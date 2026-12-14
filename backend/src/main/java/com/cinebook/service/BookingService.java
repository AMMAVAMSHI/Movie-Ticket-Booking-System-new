package com.cinebook.service;
import static com.cinebook.exception.ApiException.check;
import java.time.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinebook.exception.ApiException;
import com.cinebook.entity.*;
import com.cinebook.repository.*;
import com.cinebook.dto.*;
import com.cinebook.util.PriceCalculator;

@Service
public class BookingService {
  private final ShowtimeRepository shows; private final ScreenRepository screens; private final SeatClaimRepository claims; private final BookingRepository bookings;
  public BookingService(ShowtimeRepository sh,ScreenRepository s,SeatClaimRepository c,BookingRepository b){ shows=sh; screens=s; claims=c; bookings=b; }
  private Showtime upcoming(Long id){
    var s=shows.findById(id).orElseThrow(()->new ApiException(404,"Show not found"));
    check(s.startsAt.isAfter(LocalDateTime.now()),"This show has started"); return s;
  }
  public List<String> takenSeats(Long showId){ return claims.findByShowId(showId).stream().filter(c->c.bookingCode!=null||c.expiresAt.isAfter(Instant.now())).map(c->c.seat).toList(); }
  @Transactional public QuoteResponse hold(Account u,Long showId,OrderRequest o){
    var s=upcoming(showId); var seats=o.seats();
    check(seats!=null&&!seats.isEmpty()&&seats.size()<=10&&new HashSet<>(seats).size()==seats.size(),"Pick 1 to 10 seats");
    var until=Instant.now().plusSeconds(300);
    var quote=PriceCalculator.quote(s,screens.findById(s.screenId).orElseThrow(),seats,o.coupon(),until);
    claims.release(showId,Instant.now(),u.id);
    for(String seat:seats){ var c=new SeatClaim(); c.showId=showId; c.userId=u.id; c.seat=seat; c.expiresAt=until; claims.saveAndFlush(c); }
    return quote;
  }
  @Transactional public void release(Account u,Long showId){ claims.release(showId,Instant.now(),u.id); }
  @Transactional public Booking pay(Account u,Long showId,OrderRequest o){
    var s=upcoming(showId);
    var held=claims.findByShowIdAndUserIdAndBookingCodeIsNullAndExpiresAtAfter(showId,u.id,Instant.now());
    check(!held.isEmpty(),"Your seat hold expired. Select seats again");
    var seats=held.stream().map(c->c.seat).toList();
    var q=PriceCalculator.quote(s,screens.findById(s.screenId).orElseThrow(),seats,o.coupon(),null);
    var b=new Booking(); b.code="CB-"+UUID.randomUUID().toString().substring(0,8).toUpperCase(); b.userId=u.id; b.email=u.email; b.showId=showId; b.seats=String.join(", ",seats);
    b.method=o.method(); b.status="CONFIRMED"; b.createdAt=LocalDateTime.now();
    b.subtotal=q.subtotal(); b.fee=q.fee(); b.discount=q.discount(); b.total=q.total();
    // Demo payment: verify a real gateway signature here before confirming.
    held.forEach(c->c.bookingCode=b.code); return bookings.save(b);
  }
  public List<Booking> list(Account u){ return "ADMIN".equals(u.role)?bookings.findAll():bookings.findByUserIdOrderByIdDesc(u.id); }
  @Transactional public Booking cancel(Account u,String code){
    var b=bookings.findByCode(code).filter(x->"ADMIN".equals(u.role)||x.userId.equals(u.id)).orElseThrow(()->new ApiException(404,"Booking not found"));
    check("CONFIRMED".equals(b.status)&&("ADMIN".equals(u.role)||shows.findById(b.showId).orElseThrow().startsAt.isAfter(LocalDateTime.now().plusHours(2))),"Cancellation closes 2 hours before the show");
    b.status="CANCELLED"; claims.deleteByBookingCode(code); return b;
  }
}
