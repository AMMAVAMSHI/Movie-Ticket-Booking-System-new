package com.cinebook.dto;
import java.util.List;

public record OrderRequest(List<String> seats, String coupon, String method) {}
