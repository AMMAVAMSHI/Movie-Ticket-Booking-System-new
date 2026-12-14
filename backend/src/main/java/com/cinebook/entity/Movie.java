package com.cinebook.entity;
import jakarta.persistence.*;
import java.time.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity 
public class Movie extends BaseEntity {
  public String title, language, genre, certificate; public int duration; @Column(length=1000) public String posterUrl, description, trailerUrl; public Double rating;
}
