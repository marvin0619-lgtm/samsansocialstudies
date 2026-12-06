"use strict";

const studentAccount=(()=>{
  const config=window.samsanAuthConfig;
  const signIn=document.getElementById("google-sign-in");
  const signOut=document.getElementById("google-sign-out");
  const message=document.getElementById("account-status");
  const entry=document.getElementById("join");
  const student=document.getElementById("student");
  const local=location.protocol==="file:";
  let client;
  let accountId=null;
  let savedProgress=null;
  let queue=Promise.resolve();

  function loadSDK() {
    return new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js";
      script.onload=()=>window.supabase?.createClient ? resolve(window.supabase) : reject(new Error("SDK unavailable"));
      script.onerror=()=>reject(new Error("SDK unavailable"));
      document.head.append(script);
    });
  }

  async function init() {
    if(!config?.url || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey??"")){
      message.textContent="Google 로그인 연결을 준비하고 있어요.";
      return;
    }
    try {
      const sdk=await loadSDK();
      client=sdk.createClient(config.url,config.publishableKey,{
        auth:{flowType:"pkce",detectSessionInUrl:true,persistSession:true}
      });
      const {data,error}=await client.auth.getSession();
      const url=new URL(location.href);
      const callbackError=url.searchParams.has("error")||new URLSearchParams(url.hash.slice(1)).has("error");
      if(callbackError){
        for(const key of ["error","error_code","error_description","code","state"])url.searchParams.delete(key);
        url.hash="";
        history.replaceState(null,"",url.pathname+url.search);
      }
      if(!data.session){
        message.textContent=callbackError||error?"로그인을 완료하지 못했어요. 다시 시도해 주세요.":"Google 계정으로 로그인하면 학습 기록을 저장할 수 있어요.";
        signIn.disabled=false;
        return;
      }
      accountId=data.session.user.id;
      client.auth.onAuthStateChange((event,session)=>{
        if(event==="SIGNED_OUT" || (session && session.user.id!==accountId))location.replace(location.pathname);
      });
      signIn.hidden=true;
      signOut.hidden=false;
      const result=await client.from("student_progress").select("student_number,checkpoint").eq("user_id",accountId).maybeSingle();
      if(result.error){
        message.textContent="학습 기록을 불러오지 못했어요. 화면을 새로고침해 다시 시도해 주세요.";
        return;
      }
      savedProgress=result.data;
      if(savedProgress?.student_number)student.value=savedProgress.student_number;
      message.textContent="Google 계정으로 로그인했어요.";
      entry.hidden=false;
    }catch{
      message.textContent="Google 로그인에 연결하지 못했어요. 화면을 새로고침해 다시 시도해 주세요.";
    }
  }

  signIn.addEventListener("click",async()=>{
    if(!client)return;
    signIn.disabled=true;
    try{
      const url=new URL(location.pathname,location.origin);
      const {error}=await client.auth.signInWithOAuth({provider:"google", options:{redirectTo:url.href,queryParams:{prompt:"select_account"}}});
      if(error)throw error;
    }catch{
      message.textContent="Google 로그인을 시작하지 못했어요. 다시 시도해 주세요.";
      signIn.disabled=false;
    }
  });
  signOut.addEventListener("click",async()=>{
    signOut.disabled=true;
    try{
      await queue;
      const {error}=await client.auth.signOut({scope:"local"});
      if(error)throw error;
      location.replace(location.pathname);
    }catch{
      message.textContent="로그아웃을 완료하지 못했어요. 다시 시도해 주세요.";
      signOut.disabled=false;
    }
  });

  function save(studentNumber,checkpoint){
    if(!accountId)return;
    savedProgress={student_number:studentNumber,checkpoint};
    const payload={user_id:accountId,...savedProgress};
    queue=queue.then(async()=>{
      const {error}=await client.from("student_progress").upsert(payload,{onConflict:"user_id"});
      if(error)throw error;
      document.getElementById("save-status").textContent="학습 기록 저장됨";
    }).catch(()=>{
      document.getElementById("save-status").textContent="학습 기록을 저장하지 못했어요. 다음 저장 때 다시 시도해요.";
    });
  }
  if(local) {
    document.getElementById("account").hidden=true;
    entry.hidden=false;
  } else init();
  return {
    canStart:()=>local||Boolean(accountId&&!entry.hidden),
    progress:()=>savedProgress,
    save
  };
})();
