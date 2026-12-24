/* Mo Games: text on a ribbon follows the ribbon's upward curve.
   The element keeps its box (padding, ribbon picture, size); its text is hidden but still takes its
   space, and the same text is drawn on top along a gentle arc with SVG, in the element's own font,
   colour, outline (-webkit-text-stroke) and shadow. Text that the game changes later, and matching
   elements added later, are followed. Which elements arch is set per game in ARCH below. */
(function(){
'use strict';
if(window.MoArch)return;
var ARCH={
  'MoArchery':['#win h3'],
  'MoBlockPop':['.ribbon','.nbm b'],
  'MoPipe/twist':['#rt'],
  'MoJourney':['.lrib']
};
var NS='http://www.w3.org/2000/svg',BEND=.045,uid=0;
function game(){var p=location.pathname.replace(/\/index\.html$/,'').replace(/\/+$/,'').split('/');
  for(var k in ARCH){var n=k.split('/').length;if(p.slice(-n).join('/')===k)return k}return null}

function arch(el){
  if(el._mgArch)return;el._mgArch=1;
  var span,svg,text,tp,path,id='_mgArc'+(++uid),busy=false;
  if(getComputedStyle(el).position==='static')el.style.position='relative';
  function build(){busy=true;
    var t=el.textContent;el.textContent='';
    span=document.createElement('span');span.className='_mgArT';span.textContent=t;span.style.visibility='hidden';
    svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');
    svg.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    path=document.createElementNS(NS,'path');path.setAttribute('id',id);path.setAttribute('fill','none');
    text=document.createElementNS(NS,'text');tp=document.createElementNS(NS,'textPath');
    tp.setAttribute('href','#'+id);tp.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href','#'+id);
    tp.setAttribute('startOffset','50%');tp.setAttribute('text-anchor','middle');tp.textContent=t;
    text.appendChild(tp);svg.appendChild(path);svg.appendChild(text);el.appendChild(span);el.appendChild(svg);
    el.setAttribute('aria-label',t);busy=false;draw()}
  function draw(){if(!span)return;var W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;
    var cs=getComputedStyle(el),fs=parseFloat(cs.fontSize)||20,
        x0=span.offsetLeft,w=span.offsetWidth,top=span.offsetTop,lh=span.offsetHeight||fs*1.2;
    /* baseline of the hidden text; the arc lifts the middle by b, so the ends drop b/2 to stay centred */
    var b=Math.max(2,W*BEND),y=top+lh/2+fs*.34+b/2,pad=w*.25,
        a=x0-pad,c=x0+w+pad;
    path.setAttribute('d','M'+a+','+y+' Q'+(W/2)+','+(y-2*b)+' '+c+','+y);
    var sw=parseFloat(cs.webkitTextStrokeWidth||cs.getPropertyValue('-webkit-text-stroke-width'))||0,
        sc=cs.webkitTextStrokeColor||cs.getPropertyValue('-webkit-text-stroke-color')||'transparent';
    text.style.cssText='font-family:'+cs.fontFamily+';font-size:'+fs+'px;font-weight:'+cs.fontWeight+';letter-spacing:'+cs.letterSpacing+
      ';fill:'+cs.color+';stroke:'+(sw?sc:'none')+';stroke-width:'+(sw*2)+'px;stroke-linejoin:round;paint-order:stroke fill';
    /* the first text-shadow becomes a drop shadow (SVG text ignores text-shadow) */
    var sh=cs.textShadow&&cs.textShadow!=='none'?cs.textShadow.split(/,(?![^(]*\))/)[0].trim():'';
    var m=sh&&sh.match(/^(rgba?\([^)]*\)|#[0-9a-f]+|[a-z]+)\s+(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+([\d.]+)px)?/i);
    if(!m&&sh)m=sh.match(/^(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+([\d.]+)px)?\s+(rgba?\([^)]*\)|#[0-9a-f]+|[a-z]+)/i),m=m&&[0,m[4],m[1],m[2],m[3]];
    svg.style.filter=m?'drop-shadow('+m[2]+'px '+m[3]+'px '+(m[4]||0)+'px '+m[1]+')':''}
  build();
  /* the game replaced the text (textContent = ...): build again; our own text changed: redraw */
  new MutationObserver(function(){if(busy)return;if(!el.contains(svg)||!el.contains(span))build();else if(tp.textContent!==span.textContent){busy=true;tp.textContent=span.textContent;el.setAttribute('aria-label',span.textContent);busy=false;draw()}})
    .observe(el,{childList:true,characterData:true,subtree:true});
  if(window.ResizeObserver)new ResizeObserver(draw).observe(el);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw);
}
function scan(sels){sels.forEach(function(s){try{document.querySelectorAll(s).forEach(arch)}catch(e){}})}
var g=game();window.MoArch={arch:arch};if(!g)return;
var sels=ARCH[g];
function start(){scan(sels);new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)if(ms[i].addedNodes.length){scan(sels);break}})
  .observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
