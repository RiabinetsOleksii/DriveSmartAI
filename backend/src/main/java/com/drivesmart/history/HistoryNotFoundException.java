package com.drivesmart.history;

public class HistoryNotFoundException extends RuntimeException {
    public HistoryNotFoundException() {
        super("History entry not found");
    }
}
