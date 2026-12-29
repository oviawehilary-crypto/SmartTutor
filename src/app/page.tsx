 "use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

type Tutor = {id:string; name:string; subjects:string[]; bio:string; hourlyRate:number; level:string; verified?:boolean};
export default function Home() {
  const [user,setUser]=useState<any>(null), [tutors,setTutors]=useState<Tutor[]>([]);
  const [mode,setMode]=useState<"signup"|"login">("signup"), [role,setRole]=useState("student");
  const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[name,setName]=useState("");
  const [subject,setSubject]=useState(""),[notice,setNotice]=useState("");
  useEffect(()=>onAuthStateChanged(auth,setUser),[]);
  useEffect(()=>onSnapshot(query(collection(db,"tutors"),orderBy("name")),s=>setTutors(s.docs.map(d=>({id:d.id,...d.data()} as Tutor)))),[]);
  async function account(e: React.FormEvent) {
  e.preventDefault();
alert("SmartTutor form submitted");
  try {
    if (mode === "signup") {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const selectedRole = role === "tutor" ? "student" : role;

      await setDoc(doc(db, "users", cred.user.uid), {
        uid: cred.user.uid,
        name,
        email,
        role: selectedRole,
        createdAt: serverTimestamp(),
        status: role === "tutor"
          ? "tutor_application_pending"
          : "active"
      });

      if (role === "tutor") {
        await setDoc(doc(db, "tutorApplications", cred.user.uid), {
          uid: cred.user.uid,
          name,
          email,
          status: "pending",
          createdAt: serverTimestamp()
        });
      }

      setNotice(
        role === "tutor"
          ? "Account created. Your tutor application is awaiting approval."
          : "Account created successfully."
      );

    } else {
      await signInWithEmailAndPassword(auth, email, password);
      setNotice("Signed in successfully.");
    }

  } catch (err: any) {
      alert("Firebase error: " + err.message);
        setNotice(err.message);
        }
  }
    

}

async function book(t: Tutor) {
  if (!user) {
    setNotice("Please create an account or log in before booking.");
    return;
  }

  const date = prompt("Enter preferred date and time (West Africa Time):");
  if (!date) return;

  try {
    await addDoc(collection(db, "bookings"), {
      studentUid: user.uid,
      tutorId: t.id,
      tutorUid: t.id,
      tutorName: t.name,
      subject: t.subjects?.[0] || "General",
      requestedDate: date,
      status: "requested",
      createdAt: serverTimestamp()
    });

    setNotice("Booking request sent. The tutor must accept it before payment.");

  } catch (err: any) {
    setNotice(err.message);
  }
}
  const shown=tutors.filter(t=>!subject||`${t.name} ${t.subjects?.join(" ")}`.toLowerCase().includes(subject.toLowerCase()));
  return <main>
    <header><a className="brand" href="#">S <b>SmartTutor</b></a><nav><a href="#tutors">Find a tutor</a><a href="#how">How it works</a>{user?<button onClick={()=>signOut(auth)}>Log out</button>:<a href="#account">Join / Log in</a>}</nav></header>
    <section className="hero"><div><span className="pill">ONLINE LEARNING • NIGERIA FIRST</span><h1>Learn smarter.<br/><em>Go further.</em></h1><p>Connect with tutors, book online lessons and build skills at your own pace.</p><a className="cta" href="#tutors">Explore tutors →</a></div><div className="heroBox"><div className="lesson"><span className="pill">SMART LEARNING</span><h2>Your goals.<br/>Your tutor.<br/>Your pace.</h2><p>Live lessons and recorded learning in one place.</p><div className="numbers"><b>1:1 <small>Support</small></b><b>Any level <small>All ages*</small></b></div><small>*Minors require parent/guardian involvement.</small></div></div></section>
    {notice&&<div className="notice">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
    <section id="tutors"><div className="sectionTitle"><h2>Find your tutor</h2><p>Search the tutor directory.</p></div><input className="search" placeholder="Search tutor or subject e.g. Mathematics" value={subject} onChange={e=>setSubject(e.target.value)}/><div className="grid">
      {shown.map(t=><article className="card" key={t.id}><div className="initial">{t.name?.slice(0,1)||"T"}</div><h3>{t.name} {t.verified&&<span className="verified">✓ Verified</span>}</h3><p>{t.subjects?.join(" • ")}</p><p>{t.bio}</p><div className="cardFoot"><b>₦{Number(t.hourlyRate||0).toLocaleString()} / hour</b><button onClick={()=>book(t)}>Request lesson</button></div></article>)}
      {!shown.length&&<p className="muted">No tutor profiles found yet. Add your first tutor in Firestore after verification.</p>}
    </div></section>
    <section id="how" className="how"><h2>How SmartTutor works</h2><div className="steps"><div><b>01</b><h3>Create an account</h3><p>Join as a learner, parent or tutor.</p></div><div><b>02</b><h3>Find and request</h3><p>Choose a tutor and request a lesson time.</p></div><div><b>03</b><h3>Learn and review</h3><p>After tutor acceptance, pay securely and attend your class.</p></div></div></section>
    <section id="account" className="account"><div><h2>{mode==="signup"?"Join SmartTutor":"Welcome back"}</h2><p>Create a student, parent or tutor account.</p><form onSubmit={account}>
      {mode==="signup"&&<><label>Full name<input required value={name} onChange={e=>setName(e.target.value)}/></label><label>Join as<select value={role} onChange={e=>setRole(e.target.value)}><option value="student">Student</option><option value="parent">Parent / Guardian</option><option value="tutor">Tutor</option></select></label></>}
      <label>Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
      <button className="cta" type="submit">{mode==="signup"?"Create account":"Log in"}</button>
    </form><button className="switch" onClick={()=>setMode(mode==="signup"?"login":"signup")}>{mode==="signup"?"Already registered? Log in":"New to SmartTutor? Create account"}</button></div><aside><h3>For tutors</h3><p>Set your subjects, hourly rate and availability. Tutor profiles should be reviewed and approved by the SmartTutor team before appearing publicly.</p><h3>For families</h3><p>Parents or guardians must manage accounts and communications for younger learners. Do not share private contact details in public profiles.</p></aside></section>
    <footer>© 2026 SmartTutor · Learn Smarter. Teach Better. Succeed Together.</footer>
  </main>;
}
