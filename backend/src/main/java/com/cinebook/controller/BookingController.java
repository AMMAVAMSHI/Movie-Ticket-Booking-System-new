package com.cinebook.controller;
import org.springframework.web.bind.annotation.*;
import com.cinebook.service.*;
import java.util.List;
import com.cinebook.entity.*;
import com.cinebook.dto.*;
import com.cinebook.security.AuthGuard;

@RestController @RequestMapping("/api")
public class BookingController {
  private final BookingService service; private final AuthGuard guard;
  public BookingController(BookingService service,AuthGuard guard){ this.service=service; this.guard=guard; }
  @GetMapping("/shows/{id}/seats") public List<String> seats(@PathVariable Long id){ return service.takenSeats(id); }
  @PostMapping("/shows/{id}/hold") public QuoteResponse hold(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id,@RequestBody OrderRequest o){ return service.hold(guard.user(h),id,o); }
  @DeleteMapping("/shows/{id}/hold") public void release(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id){ service.release(guard.user(h),id); }
  @PostMapping("/shows/{id}/pay") public Booking pay(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id,@RequestBody OrderRequest o){ return service.pay(guard.user(h),id,o); }
  @GetMapping("/bookings") public List<Booking> mine(@RequestHeader(value="Authorization",required=false) String h){ return service.list(guard.user(h)); }
  @PostMapping("/bookings/{code}/cancel") public Booking cancel(@RequestHeader(value="Authorization",required=false) String h,@PathVariable String code){ return service.cancel(guard.user(h),code); }
}
