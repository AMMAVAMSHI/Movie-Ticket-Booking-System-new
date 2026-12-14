package com.cinebook.config;
import java.time.LocalDate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.cinebook.entity.*;
import com.cinebook.repository.*;

@Configuration
public class DataSeeder {
  @Bean CommandLineRunner seed(AccountRepository accounts,MovieRepository movies,TheaterRepository theaters,ScreenRepository screens,ShowtimeRepository shows,PasswordEncoder encoder,@Value("${admin.password}") String password){
    return args -> {
      if(accounts.count()==0){ var a=new Account(); a.email="admin@cinebook.local"; a.role="ADMIN"; a.passwordHash=encoder.encode(password); accounts.save(a); }
      if(movies.count()>0) return;
      // title, language, genre, certificate, minutes (placeholder), poster file, earliest show date
      String[][] films={
        {"Avengers: Doomsday","English","Action","UA13+","150","avengers-doomsday","2026-12-18"},
        {"Idupu Kayitham","Telugu","Family, Drama","UA16+","140","idupu-kayitham","2026-12-14"},
        {"Dune: Part Three","English","Sci-fi","UA16+","150","dune-part-three","2026-12-18"},
        {"Vrushakarma","Telugu","Action","UA16+","150","vrushakarma","2026-12-14"}};
      var t=theaters.findAll().stream().filter(x->"Sample Cineplex".equals(x.name)).findFirst().orElseGet(()->{
        var n=new Theater(); n.name="Sample Cineplex"; n.city="Hyderabad"; n.address="Suchitra"; return theaters.save(n); });
      for(String[] f:films){
        var m=new Movie(); m.title=f[0]; m.language=f[1]; m.genre=f[2]; m.certificate=f[3]; m.duration=Integer.parseInt(f[4]); m.posterUrl="/posters/"+f[5]+".jpg"; m.description=""; movies.save(m);
        var sc=new Screen(); sc.theaterId=t.id; sc.name=f[0]+" screen"; sc.rowCount=9; sc.colCount=14; screens.save(sc);
        var first=LocalDate.now().plusDays(1); var release=LocalDate.parse(f[6]); if(release.isAfter(first)) first=release;
        for(int d=0;d<3;d++) for(int h: new int[]{10,14,18}){
          var x=new Showtime(); x.movieId=m.id; x.screenId=sc.id; x.startsAt=first.plusDays(d).atTime(h,0);
          x.format="DOLBY 7.1"; x.silver=200; x.gold=250; x.premium=350; shows.save(x);
        }
      }
    };
  }
}
