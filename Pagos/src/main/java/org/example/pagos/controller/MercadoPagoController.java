package org.example.pagos.controller;

import com.mercadopago.MercadoPagoConfig;
import com.mercadopago.client.preference.PreferenceBackUrlsRequest;
import com.mercadopago.client.preference.PreferenceClient;
import com.mercadopago.client.preference.PreferenceItemRequest;
import com.mercadopago.client.preference.PreferenceRequest;
import com.mercadopago.exceptions.MPApiException;
import com.mercadopago.exceptions.MPException;
import com.mercadopago.resources.preference.Preference;
import org.example.pagos.DTOS.DepositoGarantiaDTO;
import org.example.pagos.DTOS.MercadoPagoPaymentResponse;
import org.example.pagos.DTOS.PagoRequestDTO;
import org.example.pagos.client.NotificationClient;
import org.example.pagos.client.SubastaClient;
import org.example.pagos.entities.PagoEntity;
import org.example.pagos.repositories.DepositoRepository;
import org.example.pagos.repositories.PagoRepository;
import org.example.pagos.service.PagoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/pagos")
public class MercadoPagoController {

    @Autowired
    private PagoService pagoService;

    @Autowired
    private PagoRepository pagoRepository;

    @Autowired
    private DepositoRepository depositoRepository;

    @Autowired
    private NotificationClient notificationClient;

    @Autowired
    private SubastaClient subastaClient;

    @Value("${mercadopago.access.token}")
    private String accesToken;

    @Value("${mercadopago.sandbox:true}")
    private boolean sandbox;

    @Value("${app.public-base-url:}")
    private String publicBaseUrl;

    @PostMapping("/crear-preferencia")
    public Map<String, String> crearPreferencia(@RequestBody PagoRequestDTO dto) {
        try {
            if (accesToken == null || accesToken.isEmpty()) {
                throw new IllegalStateException("Access token no configurado");
            }

            MercadoPagoConfig.setAccessToken(accesToken);

            if (pagoRepository.existsByUsuarioIdAndSubastaIdAndEstado(
                    dto.getUsuarioId(), dto.getSubastaId(), "approved")) {
                throw new IllegalStateException("Ya pagaste esta subasta.");
            }

            if (dto.getPrecioFinal() == null || dto.getPrecioFinal().compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("El precio debe ser mayor a 0");
            }

            PreferenceItemRequest itemRequest = PreferenceItemRequest.builder()
                    .title(dto.getTitulo() != null
                            ? dto.getTitulo()
                            : "Pago Subasta #" + dto.getSubastaId())
                    .quantity(1)
                    .currencyId("ARS")
                    .unitPrice(dto.getPrecioFinal())
                    .build();

            Map<String, Object> metadata = new HashMap<>();
            metadata.put("usuario_id", String.valueOf(dto.getUsuarioId()));
            metadata.put("subasta_id", String.valueOf(dto.getSubastaId()));
            metadata.put("tipo", "pago");

            PreferenceRequest.PreferenceRequestBuilder builder = PreferenceRequest.builder()
                    .items(List.of(itemRequest))
                    .metadata(metadata);

            if (publicBaseUrl != null && !publicBaseUrl.isBlank()) {
                builder.backUrls(PreferenceBackUrlsRequest.builder()
                        .success(publicBaseUrl + "/pagos/success")
                        .failure(publicBaseUrl + "/pagos/failure")
                        .pending(publicBaseUrl + "/pagos/pending")
                        .build());
                builder.notificationUrl(publicBaseUrl + "/pagos/webhook");
                builder.autoReturn("approved");
            }

            Preference preference = new PreferenceClient().create(builder.build());

            String initPoint = sandbox
                    ? preference.getSandboxInitPoint()
                    : preference.getInitPoint();

            return Map.of(
                    "initPoint", initPoint,
                    "preferenceId", preference.getId()
            );

        } catch (MPApiException e) {
            throw new RuntimeException(
                    "Error al crear preferencia: " + e.getMessage() +
                            " (Status: " + e.getStatusCode() + ")", e
            );
        } catch (MPException e) {
            throw new RuntimeException("Error de MercadoPago: " + e.getMessage(), e);
        } catch (Exception e) {
            throw new RuntimeException("Error inesperado: " + e.getMessage(), e);
        }
    }

    @PostMapping("/crear-deposito")
    public Map<String, String> crearDeposito(@RequestBody DepositoGarantiaDTO dto) {
        try {
            MercadoPagoConfig.setAccessToken(accesToken);

            if (depositoRepository.existsByUserIdAndSubastaIdAndActivoTrue(
                    dto.getUserId(), dto.getSubastaId())) {
                throw new IllegalStateException("Ya hiciste el depósito para esta subasta.");
            }

            if (dto.getMonto() == null || dto.getMonto().compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("El monto debe ser mayor a 0");
            }

            PreferenceItemRequest itemRequest = PreferenceItemRequest.builder()
                    .title("Depósito de garantía - Subasta #" + dto.getSubastaId())
                    .quantity(1)
                    .currencyId("ARS")
                    .unitPrice(dto.getMonto())
                    .build();

            Map<String, Object> metadata = new HashMap<>();
            metadata.put("usuario_id", String.valueOf(dto.getUserId()));
            metadata.put("subasta_id", String.valueOf(dto.getSubastaId()));
            metadata.put("tipo", "garantia");

            PreferenceRequest.PreferenceRequestBuilder builder = PreferenceRequest.builder()
                    .items(List.of(itemRequest))
                    .metadata(metadata);

            if (publicBaseUrl != null && !publicBaseUrl.isBlank()) {
                builder.backUrls(PreferenceBackUrlsRequest.builder()
                        .success(publicBaseUrl + "/pagos/success")
                        .failure(publicBaseUrl + "/pagos/failure")
                        .pending(publicBaseUrl + "/pagos/pending")
                        .build());
                builder.notificationUrl(publicBaseUrl + "/pagos/webhook");
                builder.autoReturn("approved");
            }

            Preference preference = new PreferenceClient().create(builder.build());

            String initPoint = sandbox
                    ? preference.getSandboxInitPoint()
                    : preference.getInitPoint();

            return Map.of(
                    "initPoint", initPoint,
                    "preferenceId", preference.getId()
            );

        } catch (MPApiException e) {
            throw new RuntimeException("Error al crear depósito: " + e.getMessage(), e);
        } catch (Exception e) {
            throw new RuntimeException("Error: " + e.getMessage(), e);
        }
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> recibirWebhook(
            @RequestBody(required = false) Map<String, Object> webhookPayload,
            @RequestParam(required = false) Map<String, String> queryParams
    ) {
        try {
            String paymentId = null;
            String type = null;

            if (webhookPayload != null && !webhookPayload.isEmpty()) {
                type = (String) webhookPayload.get("type");
                Map<String, Object> data = (Map<String, Object>) webhookPayload.get("data");
                if (data != null && data.get("id") != null) {
                    paymentId = data.get("id").toString();
                }
            }

            if (paymentId == null && queryParams != null && !queryParams.isEmpty()) {
                type = type != null ? type : queryParams.getOrDefault("topic", queryParams.get("type"));
                paymentId = queryParams.get("id");
            }

            if (paymentId == null || paymentId.isBlank()) {
                return ResponseEntity.badRequest().body("No se encontró paymentId");
            }

            if (type != null && !"payment".equalsIgnoreCase(type)) {
                return ResponseEntity.ok("Notificación ignorada");
            }

            MercadoPagoPaymentResponse pagoMP = pagoService.obtenerPagoDesdeMP(paymentId);
            String tipo = pagoMP.getMetadata() != null
                    ? (String) pagoMP.getMetadata().get("tipo")
                    : null;

            if ("garantia".equalsIgnoreCase(tipo)) {
                pagoService.guardarDepositoDesdeWebhook(paymentId);
            } else {
                pagoService.guardarPagoDesdeWebhook(paymentId);
            }

            return ResponseEntity.ok("Webhook procesado correctamente");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al procesar webhook: " + e.getMessage());
        }
    }

    @GetMapping("/success")
    public ResponseEntity<String> paymentSuccess(@RequestParam Map<String, String> params) {
        return ResponseEntity.ok("Pago exitoso");
    }

    @GetMapping("/failure")
    public ResponseEntity<String> paymentFailure(@RequestParam Map<String, String> params) {
        return ResponseEntity.ok("Pago fallido");
    }

    @GetMapping("/pending")
    public ResponseEntity<String> paymentPending(@RequestParam Map<String, String> params) {
        return ResponseEntity.ok("Pago pendiente");
    }

    @GetMapping("/estado/{subastaId}")
    public ResponseEntity<String> obtenerEstadoPago(@PathVariable Long subastaId) {
        return ResponseEntity.ok(pagoService.getEstadoPago(subastaId));
    }

    @GetMapping("/deposito/{subastaId}/{userId}")
    public ResponseEntity<Boolean> obtenerDeposito(
            @PathVariable Long subastaId,
            @PathVariable Long userId
    ) {
        return ResponseEntity.ok(pagoService.getDeposito(userId, subastaId));
    }

    @GetMapping("/{usuarioId}")
    public List<PagoEntity> getPagosUsuario(@PathVariable Long usuarioId) {
        return pagoService.getPagosByUsuario(usuarioId);
    }
}
