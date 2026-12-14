package com.cinebook.repository;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
import com.cinebook.entity.Review;
public interface ReviewRepository extends JpaRepository<Review,Long> {
  List<Review> findByMovieIdOrderByIdDesc(Long movieId); Optional<Review> findByMovieIdAndUserId(Long movieId, Long userId);
}
