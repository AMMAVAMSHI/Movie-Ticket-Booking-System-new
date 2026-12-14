package com.cinebook.controller;
import java.util.List;
import org.springframework.web.bind.annotation.*;
import com.cinebook.entity.Review;
import com.cinebook.dto.ReviewRequest;
import com.cinebook.service.ReviewService;
import com.cinebook.security.AuthGuard;
@RestController @RequestMapping("/api")
public class ReviewController {
  private final ReviewService service; private final AuthGuard guard;
  public ReviewController(ReviewService service, AuthGuard guard){ this.service=service; this.guard=guard; }
  @GetMapping("/movies/{id}/reviews") public List<Review> list(@PathVariable Long id){ return service.list(id); }
  @PostMapping("/movies/{id}/reviews") public Review save(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id,@RequestBody ReviewRequest r){ return service.save(guard.user(h),id,r); }
  @DeleteMapping("/reviews/{id}") public void delete(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id){ guard.admin(h); service.delete(id); }
}
