package com.drivesmart.api;

import com.drivesmart.history.HistoryService;
import com.drivesmart.security.UserPrincipal;
import com.drivesmart.service.PredictionService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.io.IOException;

@RestController
public class PredictionController {
    private static final long MAX_FILE_SIZE = 5L * 1024L * 1024L;

    private final PredictionService predictionService;
    private final HistoryService historyService;

    public PredictionController(PredictionService predictionService, HistoryService historyService) {
        this.predictionService = predictionService;
        this.historyService = historyService;
    }

    @PostMapping(value = "/api/predict", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PredictionResponse predict(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal
    ) throws IOException {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("Uploaded file exceeds 5 MB");
        }
        byte[] bytes = file.getBytes();
        if (!isPngOrJpeg(bytes)) {
            throw new IllegalArgumentException("Only PNG and JPEG images are supported");
        }
        PredictionResponse prediction = predictionService.predict(bytes);
        if (principal == null) {
            return prediction;
        }
        HistoryService.HistorySaveResult saveResult =
                historyService.save(principal, prediction, file.getOriginalFilename());
        return new PredictionResponse(
                prediction.classId(),
                prediction.label(),
                prediction.confidence(),
                prediction.topPredictions(),
                saveResult.saved(),
                saveResult.error()
        );
    }

    private boolean isPngOrJpeg(byte[] bytes) {
        if (bytes.length >= 8
                && (bytes[0] & 0xff) == 0x89
                && (bytes[1] & 0xff) == 0x50
                && (bytes[2] & 0xff) == 0x4e
                && (bytes[3] & 0xff) == 0x47
                && (bytes[4] & 0xff) == 0x0d
                && (bytes[5] & 0xff) == 0x0a
                && (bytes[6] & 0xff) == 0x1a
                && (bytes[7] & 0xff) == 0x0a) {
            return true;
        }
        return bytes.length >= 3
                && (bytes[0] & 0xff) == 0xff
                && (bytes[1] & 0xff) == 0xd8
                && (bytes[2] & 0xff) == 0xff;
    }
}
