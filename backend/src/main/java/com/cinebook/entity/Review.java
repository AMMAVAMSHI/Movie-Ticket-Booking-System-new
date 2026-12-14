package com.cinebook.entity;
import jakarta.persistence.*;
@Entity @Table(uniqueConstraints=@UniqueConstraint(columnNames={"movieId","userId"}))
public class Review extends BaseEntity { public Long movieId, userId; public String name; public int stars; @Column(length=500) public String comment; }
