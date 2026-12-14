package com.cinebook.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
import com.cinebook.entity.*;

public interface BookingRepository extends JpaRepository<Booking,Long> { List<Booking> findByUserIdOrderByIdDesc(Long userId); Optional<Booking> findByCode(String code); boolean existsByShowId(Long showId); }
