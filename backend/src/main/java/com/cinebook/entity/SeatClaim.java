package com.cinebook.entity;
import jakarta.persistence.*;
import java.time.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity @Table(name="claim", uniqueConstraints=@UniqueConstraint(columnNames={"showId","seat"}))
public class SeatClaim extends BaseEntity {
  public Long showId, userId; public String seat, bookingCode; public Instant expiresAt;
}
