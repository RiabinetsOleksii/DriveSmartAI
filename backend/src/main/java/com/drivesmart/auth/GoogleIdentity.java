package com.drivesmart.auth;

public record GoogleIdentity(String subject, String email, String displayName) {}
