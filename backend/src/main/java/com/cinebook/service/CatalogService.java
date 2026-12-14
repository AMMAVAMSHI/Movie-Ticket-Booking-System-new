package com.cinebook.service;
import static com.cinebook.exception.ApiException.check;
import java.time.LocalDateTime;
import java.util.*;
import com.cinebook.dto.BulkShows;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinebook.exception.ApiException;
import com.cinebook.entity.*;
import com.cinebook.repository.*;

@Service
public class CatalogService {
  private final MovieRepository movies; private final TheaterRepository theaters; private final ScreenRepository screens; private final ShowtimeRepository shows;
  public CatalogService(MovieRepository m,TheaterRepository t,ScreenRepository s,ShowtimeRepository sh,BookingRepository b,SeatClaimRepository c){ bookings=b; claims=c; movies=m; theaters=t; screens=s; shows=sh; }
  public Map<String,Object> catalog(){ return Map.of("movies",movies.findAll(),"theaters",theaters.findAll(),"screens",screens.findAll(),"shows",shows.findAll()); }
  private final BookingRepository bookings; private final SeatClaimRepository claims;
  private static boolean has(String s){ return s!=null&&!s.isBlank(); }
  private void exists(boolean ok){ if(!ok) throw new ApiException(404,"Record not found"); }
  public Movie saveMovie(Long id,Movie m){ if(id!=null) exists(movies.existsById(id)); m.id=id; check(m.rating==null||(m.rating>=0&&m.rating<=5),"Rating must be 0 to 5"); check(has(m.title)&&m.duration>0,"Title and duration are required"); return movies.save(m); }
  public Theater saveTheater(Long id,Theater t){ if(id!=null) exists(theaters.existsById(id)); t.id=id; check(has(t.name)&&has(t.city),"Name and city are required"); return theaters.save(t); }
  private boolean booked(Long screenId){ return shows.findAll().stream().anyMatch(x->x.screenId.equals(screenId)&&bookings.existsByShowId(x.id)); }
  public Screen saveScreen(Long id,Screen s){
    check(theaters.existsById(s.theaterId)&&s.rowCount>0&&s.rowCount<=26&&s.colCount>0&&s.colCount<=30,"Use 1-26 rows and 1-30 seats per row");
    if(id!=null){ var old=screens.findById(id).orElseThrow(); check((old.rowCount==s.rowCount&&old.colCount==s.colCount)||!booked(id),"Seat layout can't change after tickets are booked");
      if(s.blocked==null) s.blocked=old.blocked;
      else { var off=Set.of(s.blocked.split(","));
        for(var x:shows.findAll()) if(x.screenId.equals(id)) check(claims.findByShowId(x.id).stream().noneMatch(c->off.contains(c.seat)),"A removed seat is already booked or on hold"); }
    }
    s.id=id; return screens.save(s);
  }
  private String problem(Showtime n,Long ignore){
    if(n.startsAt==null||!n.startsAt.isAfter(LocalDateTime.now())) return "time is in the past";
    if(n.silver<=0||n.gold<=0||n.premium<=0) return "prices must be positive";
    var m=movies.findById(n.movieId).orElse(null);
    if(m==null||!screens.existsById(n.screenId)) return "movie or screen not found";
    for(var o:shows.findAll()) if(o.screenId.equals(n.screenId)&&!o.id.equals(ignore)){
      var end=o.startsAt.plusMinutes(movies.findById(o.movieId).orElseThrow().duration+15);
      if(n.startsAt.isBefore(end)&&o.startsAt.isBefore(n.startsAt.plusMinutes(m.duration+15))) return "overlaps another show";
    }
    return null;
  }
  @Transactional public Showtime updateShow(Long id,Showtime n){
    var old=shows.findById(id).orElseThrow(()->new ApiException(404,"Show not found"));
    boolean moved=!old.movieId.equals(n.movieId)||!old.screenId.equals(n.screenId)||!old.startsAt.equals(n.startsAt);
    check(!moved||!bookings.existsByShowId(id),"Tickets are booked, so only format and prices can change");
    var issue=moved?problem(n,id):null; check(issue==null,"Can't save: "+issue);
    check(n.silver>0&&n.gold>0&&n.premium>0,"Prices must be positive");
    n.id=id; return shows.save(n);
  }
  @Transactional public Map<String,Object> schedule(BulkShows b){
    check(b.screenIds()!=null&&b.dates()!=null&&b.times()!=null&&b.screenIds().size()*b.dates().size()*b.times().size()>0,"Choose at least one screen, date and time");
    check((long)b.screenIds().size()*b.dates().size()*b.times().size()<=300,"Schedule up to 300 shows at once");
    int created=0; var skipped=new ArrayList<String>();
    for(Long screen:b.screenIds()) for(var d:b.dates()) for(var t:b.times()){
      var n=new Showtime(); n.movieId=b.movieId(); n.screenId=screen; n.startsAt=d.atTime(t); n.format=b.format(); n.silver=b.silver(); n.gold=b.gold(); n.premium=b.premium();
      var issue=problem(n,null);
      if(issue==null){ shows.save(n); created++; } else skipped.add(d+" "+t+" "+issue);
    }
    return Map.of("created",created,"skipped",skipped);
  }
  public void deleteShow(Long id){ check(!bookings.existsByShowId(id),"This show has bookings and can't be deleted"); shows.deleteById(id); }
  public void deleteMovie(Long id){ check(shows.findAll().stream().noneMatch(s->s.movieId.equals(id)),"Delete this movie's shows first"); movies.deleteById(id); }
  public void deleteScreen(Long id){ check(shows.findAll().stream().noneMatch(s->s.screenId.equals(id)),"Delete this screen's shows first"); screens.deleteById(id); }
  public void deleteTheater(Long id){ check(screens.findAll().stream().noneMatch(s->s.theaterId.equals(id)),"Delete this theater's screens first"); theaters.deleteById(id); }
}
