package com.cinebook.entity;
import jakarta.persistence.*;
import java.time.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity 
public class Showtime extends BaseEntity {
  public Long movieId, screenId; public LocalDateTime startsAt; public String format; public int silver, gold, premium;
}
