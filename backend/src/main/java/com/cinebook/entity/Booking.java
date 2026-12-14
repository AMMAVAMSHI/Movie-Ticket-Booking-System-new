package com.cinebook.entity;
import jakarta.persistence.*;
import java.time.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity 
public class Booking extends BaseEntity {
  @Column(unique=true) public String code; public Long userId, showId; public String seats, method, status, email; public int subtotal, fee, discount, total; public LocalDateTime createdAt;
}
