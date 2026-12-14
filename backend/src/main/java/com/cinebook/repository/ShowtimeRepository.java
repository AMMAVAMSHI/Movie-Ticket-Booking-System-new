package com.cinebook.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
import com.cinebook.entity.*;

public interface ShowtimeRepository extends JpaRepository<Showtime,Long> {}
