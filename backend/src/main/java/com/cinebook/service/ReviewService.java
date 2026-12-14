package com.cinebook.service;
import java.util.List;
import org.springframework.stereotype.Service;
import com.cinebook.entity.*;
import com.cinebook.repository.*;
import com.cinebook.dto.ReviewRequest;
import com.cinebook.exception.ApiException;
@Service
public class ReviewService {
  private final ReviewRepository reviews; private final MovieRepository movies;
  public ReviewService(ReviewRepository reviews, MovieRepository movies){ this.reviews=reviews; this.movies=movies; }
  public List<Review> list(Long movieId){ return reviews.findByMovieIdOrderByIdDesc(movieId); }
  public Review save(Account u, Long movieId, ReviewRequest r){
    if(!"CUSTOMER".equals(u.role)) throw new ApiException(403,"Only customers can write reviews");
    ApiException.check(movies.existsById(movieId),"Movie not found");
    ApiException.check(r.stars()>=1&&r.stars()<=5&&r.comment()!=null&&!r.comment().isBlank()&&r.comment().length()<=500,"Choose 1-5 stars and write up to 500 characters");
    var v=reviews.findByMovieIdAndUserId(movieId,u.id).orElseGet(Review::new);
    v.movieId=movieId; v.userId=u.id; v.name=u.email.substring(0,Math.min(2,u.email.indexOf('@')))+"***"; v.stars=r.stars(); v.comment=r.comment().trim();
    return reviews.save(v);
  }
  public void delete(Long id){ reviews.deleteById(id); }
}
