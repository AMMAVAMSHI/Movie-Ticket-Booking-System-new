package com.cinebook.dto;
import java.time.*;
import java.util.List;
public record BulkShows(Long movieId, List<Long> screenIds, List<LocalDate> dates, List<LocalTime> times, String format, int silver, int gold, int premium) {}
