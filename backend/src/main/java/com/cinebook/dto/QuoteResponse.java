package com.cinebook.dto;
import java.util.List;
import java.time.Instant;

public record QuoteResponse(List<String> seats, int subtotal, int fee, int discount, int total, Instant expiresAt) {}
