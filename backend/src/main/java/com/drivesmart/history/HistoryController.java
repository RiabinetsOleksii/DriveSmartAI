package com.drivesmart.history;

import com.drivesmart.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/history")
public class HistoryController {
    private final HistoryService historyService;

    public HistoryController(HistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping
    public HistoryDtos.PageResponse page(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return historyService.getPage(principal, page, size);
    }

    @GetMapping("/profile")
    public HistoryDtos.ProfileResponse profile(@AuthenticationPrincipal UserPrincipal principal) {
        return historyService.profile(principal);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        historyService.delete(principal, id);
        return ResponseEntity.noContent().build();
    }
}
