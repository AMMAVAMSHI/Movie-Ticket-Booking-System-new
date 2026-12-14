package com.cinebook.util;
import static com.cinebook.exception.ApiException.check;
import java.time.Instant;
import java.util.List;
import com.cinebook.entity.*;
import com.cinebook.dto.*;

public final class PriceCalculator {
  private PriceCalculator(){}
  public static QuoteResponse quote(Showtime s,Screen screen,List<String> seats,String coupon,Instant expiresAt){
    int sub=0;
    for(String seat:seats){
      check(seat.matches("[A-Z][1-9][0-9]?"),"Invalid seat");
      int r=seat.charAt(0)-'A', c=Integer.parseInt(seat.substring(1));
      check(r<screen.rowCount&&c<=screen.colCount,"Invalid seat");
      check(screen.blocked==null||!java.util.Arrays.asList(screen.blocked.split(",")).contains(seat),"Invalid seat");
      int tier=r*3/screen.rowCount; sub+=tier==0?s.silver:tier==1?s.gold:s.premium;
    }
    int fee=(int)Math.round(30*seats.size()*1.18);
    int off="FIRST50".equalsIgnoreCase(coupon)?Math.min(50,sub):0;
    return new QuoteResponse(seats,sub,fee,off,sub+fee-off,expiresAt);
  }
}
