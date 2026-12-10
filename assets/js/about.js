(function(){
    "use strict";
    const page=document.querySelector(".about-page");
    if(!page)return;
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
    const beliefs=[...document.querySelectorAll(".belief-panel")];
    const brands=document.querySelector(".about-brands");
    const toggle=document.querySelector(".brand-motion-toggle");
    let paused=reduce.matches;
    page.classList.add("js-about-ready");

    function setBelief(active){
        beliefs.forEach(panel=>{
            const selected=panel===active;
            panel.classList.toggle("is-active",selected);
            panel.setAttribute("aria-expanded",String(selected));
        });
    }
    beliefs.forEach(panel=>{
        panel.addEventListener("pointerenter",()=>{if(matchMedia("(hover:hover) and (min-width:769px)").matches)setBelief(panel)});
        panel.addEventListener("focus",()=>setBelief(panel));
        panel.addEventListener("click",()=>setBelief(panel));
    });

    function updateMotion(){
        if(!brands||!toggle)return;
        brands.classList.toggle("is-paused",paused);
        toggle.setAttribute("aria-pressed",String(paused));
        const label=toggle.querySelector("span");
        if(label)label.textContent=paused?"Hareketi başlat":"Hareketi durdur";
    }
    if(toggle)toggle.addEventListener("click",()=>{paused=!paused;updateMotion()});
    if(brands&&"IntersectionObserver"in window){
        new IntersectionObserver(entries=>entries.forEach(entry=>brands.classList.toggle("is-inview",entry.isIntersecting)),{threshold:.08}).observe(brands);
    }else if(brands){brands.classList.add("is-inview")}
    updateMotion();

    const reveals=[...document.querySelectorAll("[data-reveal]")];
    if(reduce.matches){reveals.forEach(item=>item.classList.add("is-visible"));return}

    if(window.gsap&&window.ScrollTrigger){
        gsap.registerPlugin(ScrollTrigger);
        const media=document.querySelector(".about-heritage-media");
        const image=document.querySelector(".about-heritage-media img");
        const items=document.querySelectorAll(".about-heritage-copy > *, .about-heritage-year, .about-scroll-cue");
        gsap.timeline({defaults:{ease:"power3.out"}})
            .fromTo(media,{clipPath:"inset(5% 6%)"},{clipPath:"inset(0% 0%)",duration:1.35})
            .fromTo(image,{scale:1.08},{scale:1.02,duration:1.65},0)
            .fromTo(items,{autoAlpha:0,y:28},{autoAlpha:1,y:0,duration:.85,stagger:.09},.28);
        reveals.forEach(item=>ScrollTrigger.create({trigger:item,start:"top 86%",once:true,onEnter:()=>item.classList.add("is-visible")}));
        const mm=gsap.matchMedia();
        mm.add("(min-width:769px)",()=>{
            gsap.to(image,{scale:1.1,yPercent:4,ease:"none",scrollTrigger:{trigger:".about-heritage",start:"top top",end:"bottom top",scrub:.7}});
            document.querySelectorAll("[data-parallax]").forEach(figure=>{
                const pic=figure.querySelector("img"),amount=Number(figure.dataset.parallax||0);
                if(pic&&amount)gsap.fromTo(pic,{yPercent:-amount*.35},{yPercent:amount,ease:"none",scrollTrigger:{trigger:figure,start:"top bottom",end:"bottom top",scrub:.8}});
            });
            document.querySelectorAll(".difference-tile img").forEach(pic=>gsap.fromTo(pic,{yPercent:-3,scale:1.06},{yPercent:3,scale:1.06,ease:"none",scrollTrigger:{trigger:pic.parentElement,start:"top bottom",end:"bottom top",scrub:.9}}));
        });
        let timer;
        addEventListener("resize",()=>{clearTimeout(timer);timer=setTimeout(()=>ScrollTrigger.refresh(),180)},{passive:true});
        addEventListener("load",()=>ScrollTrigger.refresh(),{once:true});
    }else if("IntersectionObserver"in window){
        const observer=new IntersectionObserver((entries,watcher)=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");watcher.unobserve(entry.target)}}),{threshold:.12});
        reveals.forEach(item=>observer.observe(item));
    }else{reveals.forEach(item=>item.classList.add("is-visible"))}
})();
