package com.cinebook.entity;
import jakarta.persistence.*;
import java.time.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@MappedSuperclass
public class BaseEntity { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id; }
