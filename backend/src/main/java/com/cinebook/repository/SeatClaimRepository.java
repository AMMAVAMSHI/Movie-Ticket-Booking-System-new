package com.cinebook.repository;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.*;
import com.cinebook.entity.*;

public interface SeatClaimRepository extends JpaRepository<SeatClaim,Long> {
  @Modifying @Query("delete from SeatClaim c where c.showId=?1 and c.bookingCode is null and (c.expiresAt<?2 or c.userId=?3)")
  void release(Long showId, Instant now, Long userId);
  List<SeatClaim> findByShowId(Long showId);
  void deleteByBookingCode(String code);
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  List<SeatClaim> findByShowIdAndUserIdAndBookingCodeIsNullAndExpiresAtAfter(Long showId, Long userId, Instant now);
}
