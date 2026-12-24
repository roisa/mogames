/* Mo Games: text on a ribbon follows the ribbon's upward curve.
   The element keeps its box (padding, ribbon picture, size); its text is hidden but still takes its
   space, and the same text is drawn on top along a gentle arc with SVG, in the element's own font,
   colour, outline (-webkit-text-stroke) and shadow. Text that the game changes later, and matching
   elements added later, are followed. Which elements arch is set per game in ARCH below. */
(function(){
'use strict';
if(window.MoArch)return;
/* sel: the element with the text; box: the ribbon it sits on (default: the element itself);
   cy: where the middle of the text goes, as a share of the ribbon's height: the middle of its front band,
   measured on the rendered ribbon (ink of the letters against the band's edges in the centre column) */
var ARCH={
  'MoArchery':[{sel:'#win h3',cy:.35}],
  'MoBlockPop':[{sel:'.ribbon',cy:.316},{sel:'.nbm b',cy:.315}],
  'MoPipe/twist':[{sel:'#rt',box:'.rib',cy:.324}],
  'MoJourney':[{sel:'.lrib',cy:.265}]
};
/* every ribbon: text width at most FW of the ribbon's width, text size at most FH of its height */
var FW=.54,FH=.4;
var NS='http://www.w3.org/2000/svg',BEND=.045,uid=0;
function game(){var p=location.pathname.replace(/\/index\.html$/,'').replace(/\/+$/,'').split('/');
  for(var k in ARCH){var n=k.split('/').length;if(p.slice(-n).join('/')===k)return k}return null}

function arch(el,cfg){
  if(el._mgArch)return;el._mgArch=1;cfg=cfg||{cy:.4};
  var box=cfg.box&&el.closest(cfg.box)||el;
  var span,svg,text,tp,path,id='_mgArc'+(++uid),busy=false;
  if(getComputedStyle(box).position==='static')box.style.position='relative';
  function build(){busy=true;if(svg&&svg.parentNode)svg.parentNode.removeChild(svg);
    var t=el.textContent;el.textContent='';
    span=document.createElement('span');span.className='_mgArT';span.textContent=t;span.style.visibility='hidden';
    svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');
    svg.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    path=document.createElementNS(NS,'path');path.setAttribute('id',id);path.setAttribute('fill','none');
    text=document.createElementNS(NS,'text');tp=document.createElementNS(NS,'textPath');
    tp.setAttribute('href','#'+id);tp.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href','#'+id);
    tp.setAttribute('startOffset','50%');tp.setAttribute('text-anchor','middle');tp.textContent=t;
    text.appendChild(tp);svg.appendChild(path);svg.appendChild(text);el.appendChild(span);box.appendChild(svg);
    el.setAttribute('aria-label',t);busy=false;draw()}
  function draw(){if(!span)return;var W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;
    var cs=getComputedStyle(el),f0=parseFloat(cs.fontSize)||20,w0=span.offsetWidth||1;
    /* the same share of every ribbon: as wide as FW of it at most, as tall as FH of it at most */
    var fs=Math.min(f0*FW*W/w0,FH*H),b=Math.max(2,W*BEND);
    /* the middle of the curve sits on the middle of the front band; the ends follow the band down */
    var y=cfg.cy*H+fs*.36+b;
    path.setAttribute('d','M'+(W*.04)+','+y+' Q'+(W/2)+','+(y-2*b)+' '+(W*.96)+','+y);
    var k=fs/f0; /* outline and shadow shrink or grow with the text */
    var sw=parseFloat(cs.webkitTextStrokeWidth||cs.getPropertyValue('-webkit-text-stroke-width'))||0,
        sc=cs.webkitTextStrokeColor||cs.getPropertyValue('-webkit-text-stroke-color')||'transparent';
    text.style.cssText='font-family:'+cs.fontFamily+';font-size:'+fs.toFixed(1)+'px;font-weight:'+cs.fontWeight+';letter-spacing:'+cs.letterSpacing+
      ';fill:'+cs.color+';stroke:'+(sw?sc:'none')+';stroke-width:'+Math.min(sw*2*k,fs*.1).toFixed(2)+'px;stroke-linejoin:round;paint-order:stroke fill';
    /* the first text-shadow becomes a drop shadow (SVG text ignores text-shadow) */
    var sh=cs.textShadow&&cs.textShadow!=='none'?cs.textShadow.split(/,(?![^(]*\))/)[0].trim():'';
    var m=sh&&sh.match(/^(rgba?\([^)]*\)|#[0-9a-f]+|[a-z]+)\s+(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+([\d.]+)px)?/i);
    if(!m&&sh)m=sh.match(/^(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+([\d.]+)px)?\s+(rgba?\([^)]*\)|#[0-9a-f]+|[a-z]+)/i),m=m&&[0,m[4],m[1],m[2],m[3]];
    /* a light shadow: never more than 6% of the text size */
    var cap=function(v){v=v*k;return Math.max(-fs*.06,Math.min(fs*.06,v)).toFixed(1)};
    svg.style.filter=m?'drop-shadow('+cap(m[2])+'px '+cap(m[3])+'px '+cap(m[4]||0)+'px '+m[1]+')':''}
  build();
  /* the game replaced the text (textContent = ...): build again; our own text changed: redraw */
  new MutationObserver(function(){if(busy)return;if(!box.contains(svg)||!el.contains(span))build();else if(tp.textContent!==span.textContent){busy=true;tp.textContent=span.textContent;el.setAttribute('aria-label',span.textContent);busy=false;draw()}})
    .observe(el,{childList:true,characterData:true,subtree:true});
  if(window.ResizeObserver)new ResizeObserver(draw).observe(box);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw);
}
function scan(sels){sels.forEach(function(c){try{document.querySelectorAll(c.sel).forEach(function(e){arch(e,c)})}catch(e){}})}
var g=game();window.MoArch={arch:arch};if(!g)return;
var sels=ARCH[g];
function start(){scan(sels);new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)if(ms[i].addedNodes.length){scan(sels);break}})
  .observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
