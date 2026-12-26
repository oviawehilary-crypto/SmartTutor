import { NextRequest, NextResponse } from "next/server";
// This route is a server-side payment starter. Before production, authenticate the
// booking owner and verify that the tutor accepted the booking and the amount is valid.
export async function POST(req:NextRequest){
  try{
    const {email,amountNaira,bookingId}=await req.json();
    if(!email||!Number.isFinite(amountNaira)||amountNaira<100||!bookingId)
      return NextResponse.json({error:"Valid email, amount and bookingId are required."},{status:400});
    const secret=process.env.PAYSTACK_SECRET_KEY;
    if(!secret)return NextResponse.json({error:"Payment provider is not configured."},{status:503});
    const response=await fetch("https://api.paystack.co/transaction/initialize",{
      method:"POST",headers:{"Authorization":`Bearer ${secret}`,"Content-Type":"application/json"},
      body:JSON.stringify({email,amount:Math.round(amountNaira*100),reference:`st_${bookingId}_${Date.now()}`,
        callback_url:`${process.env.NEXT_PUBLIC_APP_URL}/payment/verify`,metadata:{bookingId}})
    });
    const data=await response.json();
    return NextResponse.json(data,{status:response.status});
  }catch{return NextResponse.json({error:"Unable to initialize payment."},{status:500});}
}
