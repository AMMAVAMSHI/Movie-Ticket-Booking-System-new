package com.cinebook.entity;
import jakarta.persistence.*;
import java.time.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity 
public class Screen extends BaseEntity {
  public Long theaterId; public String name; public int rowCount, colCount; @Column(length=4000) public String blocked;
}
