package com.cinebook.entity;
import jakarta.persistence.*;
import java.time.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity 
public class Account extends BaseEntity {
  @Column(unique=true) public String email; @JsonIgnore public String passwordHash; public String role; @JsonIgnore public String token;
}
