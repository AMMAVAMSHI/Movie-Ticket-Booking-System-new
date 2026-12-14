package com.cinebook.entity;
import jakarta.persistence.*;
import java.time.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity 
public class Theater extends BaseEntity {
  public String name, city, address;
}
