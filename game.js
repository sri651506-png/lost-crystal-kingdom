
"use strict";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);

const W = canvas.width;
const H = canvas.height;
const GROUND = 520;

const screens = {
  select: $("selectScreen"),
  instruction: $("instructionScreen"),
  game: $("gameScreen")
};

const characters = [
  {name:"Princess Aria",role:"Crystal Guardian",skin:"#edbd9b",hair:"#44233d",dress:"#d86bb1",power:"#ff9be4"},
  {name:"Warrior Mira",role:"Royal Warrior",skin:"#c58b6d",hair:"#30201c",dress:"#397dbd",power:"#78dfff"},
  {name:"Prince Leo",role:"Prince of Light",skin:"#e9bd98",hair:"#56351f",dress:"#d4a443",power:"#ffe28a"},
  {name:"Wizard Elara",role:"Master of Magic",skin:"#f0c7a8",hair:"#d8d7ec",dress:"#7954c9",power:"#c5a0ff"}
];

// Each level has its own title, world, mission and mission object.
const levels = [
 ["The Lost Fairy","Enchanted Forest","Rescue the trapped fairy","rescue"],
 ["Broken Bridge","Enchanted Forest","Collect bridge pieces and repair the crossing","repair"],
 ["Forest Maze","Enchanted Forest","Find the three hidden forest runes","rune"],
 ["Lost Puppy","Enchanted Forest","Find the lost puppy and guide it home","rescue"],
 ["Guardian Trial","Enchanted Forest","Defeat the Forest Guardian","boss"],

 ["Frozen Lake","Frozen Kingdom","Activate the three ice seals","seal"],
 ["Ice Key Mystery","Frozen Kingdom","Find the hidden castle key","key"],
 ["Snowman Rescue","Frozen Kingdom","Recover the snowman's missing parts","repair"],
 ["Frozen Castle","Frozen Kingdom","Unlock the frozen castle gates","key"],
 ["Ice Dragon Escape","Frozen Kingdom","Defeat the Ice Dragon","boss"],

 ["Desert Race","Golden Desert","Reach the finish through the sandstorm","race"],
 ["Ancient Symbols","Golden Desert","Activate the ancient temple symbols","rune"],
 ["Sandstorm Escape","Golden Desert","Find the shelter before the storm","escape"],
 ["Lost Caravan","Golden Desert","Recover the lost caravan supplies","repair"],
 ["Golden Temple","Golden Desert","Defeat the Temple Guardian","boss"],

 ["Ocean Pearl","Underwater Kingdom","Find the three ocean pearls","pearl"],
 ["Sea Creature Rescue","Underwater Kingdom","Rescue the trapped sea creatures","rescue"],
 ["Sunken Ship","Underwater Kingdom","Recover the ship's treasure map","treasure"],
 ["Coral Puzzle","Underwater Kingdom","Activate the coral pattern","rune"],
 ["Ocean Heart","Underwater Kingdom","Defeat the Ocean Guardian","boss"],

 ["Haunted Mansion","Shadow Kingdom","Find the hidden mansion relics","treasure"],
 ["Mirror World","Shadow Kingdom","Activate the mirror portals","rune"],
 ["Ghost Chase","Shadow Kingdom","Escape the haunted ghost","escape"],
 ["Secret Library","Shadow Kingdom","Recover the four enchanted books","repair"],
 ["Shadow Tower","Shadow Kingdom","Defeat the Shadow Guardian","boss"],

 ["Dragon Egg","Dragon Island","Protect and recover the dragon egg","rescue"],
 ["Lava Crossing","Dragon Island","Cross the dangerous lava platforms","race"],
 ["Fire Crystal","Dragon Island","Activate the three fire crystals","seal"],
 ["Baby Dragon Rescue","Dragon Island","Rescue the baby dragon","rescue"],
 ["Dragon Challenge","Dragon Island","Defeat the Fire Dragon","boss"],

 ["Sky Island","Sky Kingdom","Activate the floating island beacons","seal"],
 ["Wind Puzzle","Sky Kingdom","Activate the wind machines","rune"],
 ["Cloud Bridge","Sky Kingdom","Collect cloud bridge pieces","repair"],
 ["Lost Bird","Sky Kingdom","Find the lost sky bird","rescue"],
 ["Sky Palace","Sky Kingdom","Defeat the Cloud Guardian","boss"],

 ["Crystal Matching","Crystal Kingdom","Activate the matching crystal stones","rune"],
 ["Laser Maze","Crystal Kingdom","Cross the laser chamber","escape"],
 ["Crystal Mining","Crystal Kingdom","Recover the rare crystal fragments","treasure"],
 ["Energy Machine","Crystal Kingdom","Repair the energy machine","repair"],
 ["Crystal Heart","Crystal Kingdom","Defeat the Crystal Guardian","boss"],

 ["Royal Tournament","Final Kingdom","Complete the royal challenge","race"],
 ["Secret Passage","Final Kingdom","Find the hidden royal passage","key"],
 ["Royal Riddle","Final Kingdom","Activate the ancient answer stones","rune"],
 ["Guardian Rescue","Final Kingdom","Rescue the royal guardian","rescue"],
 ["Magic Potion","Final Kingdom","Recover the three potion ingredients","treasure"],
 ["Time Trial","Final Kingdom","Survive the timed obstacle course","race"],
 ["Final Key Hunt","Final Kingdom","Collect the three royal keys","key"],
 ["Dark Castle","Final Kingdom","Escape the dark castle traps","escape"],
 ["Royal Trials","Final Kingdom","Activate the royal crystal seals","seal"],
 ["The Last Guardian","Final Kingdom","Defeat the final guardian","boss"],
 ["The Lost Crystal Kingdom","Final Kingdom","Restore the heart of the kingdom","final"]
];

const palettes = [
 ["#102b45","#4c896f","#193b38"],
 ["#1b3a61","#a5d9ef","#b8eaff"],
 ["#6a4028","#e8b15c","#68402a"],
 ["#073d57","#4da2a7","#14536c"],
 ["#21152f","#76508d","#291b3e"],
 ["#442127","#d75a36","#622b22"],
 ["#254c79","#b6e1f4","#3a6289"],
 ["#28234d","#8065a9","#282047"]
];

let selectedCharacter = 0;
let level = 1;
let score = 0;
let lives = 5;
let health = 100;

let playing = false;
let paused = false;
let keys = {};
let lastTime = 0;
let animationId = null;
let camera = 0;
let worldWidth = 2300;
let elapsed = 0;
let missionProgress = 0;
let missionTarget = 3;
let levelObjects = [];
let platforms = [];
let hazards = [];
let enemies = [];
let particles = [];
let player;
let boss = null;
let exitGate;
let checkpoint = 100;
let screenShake = 0;

let cooldown = {sword:0,magic:0,shield:0,dodge:0};
let active = {shield:0,dodge:0};
let doubleJumpUsed = false;

const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const random = (a,b)=>a+Math.random()*(b-a);

function showScreen(name) {
  Object.values(screens).forEach(s=>s.classList.remove("active"));
  screens[name].classList.add("active");
}

function heroSVG(c) {
  return `<svg viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="60" cy="190" rx="29" ry="6" fill="#000" opacity=".4"/>
    <path d="M34 75 Q12 25 38 10 Q76 -4 91 25 L86 100Z" fill="${c.hair}"/>
    <circle cx="60" cy="48" r="24" fill="${c.skin}"/>
    <path d="M36 42 Q34 8 65 10 Q89 10 85 45 Q64 25 48 32Z" fill="${c.hair}"/>
    <circle cx="51" cy="48" r="2.5" fill="#261a25"/>
    <circle cx="68" cy="48" r="2.5" fill="#261a25"/>
    <path d="M52 60 Q60 66 68 60" stroke="#9d4e5d" fill="none" stroke-width="2"/>
    <path d="M42 76 L78 76 L95 145 L25 145Z" fill="${c.dress}" stroke="#f9d98b" stroke-width="2"/>
    <path d="M42 84 L26 119 M78 84 L94 119" stroke="${c.skin}" stroke-width="10"/>
    <path d="M45 145 L43 182 M75 145 L77 182" stroke="${c.skin}" stroke-width="13"/>
    <path d="M30 185 L52 185 L55 194 L25 194 M67 185 L88 185 L93 194 L64 194" fill="#f2dbb4"/>
    <path d="M44 88 L60 105 L76 88" fill="none" stroke="#ffeeb9" stroke-width="3"/>
    <circle cx="60" cy="119" r="7" fill="${c.power}" stroke="#fff" stroke-width="2"/>
  </svg>`;
}

function renderCharacters() {
  $("characterGrid").innerHTML = characters.map((c,i)=>`
    <div class="character-card" data-index="${i}">
      <div class="hero-preview">${heroSVG(c)}</div>
      <h3>${c.name}</h3>
      <p>${c.role}</p>
    </div>`).join("");

  document.querySelectorAll(".character-card").forEach(card=>{
    card.addEventListener("click",()=>{
      selectedCharacter=Number(card.dataset.index);
      document.querySelectorAll(".character-card").forEach(c=>c.classList.remove("selected"));
      card.classList.add("selected");
      $("selectedInfo").textContent=characters[selectedCharacter].name+" selected!";
      $("chooseButton").disabled=false;
    });
  });
}

function updateHUD() {
  $("levelValue").textContent=level;
  $("scoreValue").textContent=score;
  $("livesValue").textContent="♥ ".repeat(lives).trim();
  $("healthBar").style.width=health+"%";
  $("progressValue").textContent=missionProgress+" / "+missionTarget;
  $("magicStatus").textContent=cooldown.magic<=0?"✦ Magic ready":"✦ Magic charging";
  $("shieldStatus").textContent=cooldown.shield<=0?"◇ Shield ready":"◇ Shield charging";
  $("dodgeStatus").textContent=cooldown.dodge<=0?"➤ Dodge ready":"➤ Dodge charging";

  if(boss) {
    $("bossHud").classList.add("show");
    $("bossName").textContent=boss.name;
    $("bossHealthBar").style.width=Math.max(0,boss.hp/boss.maxHp*100)+"%";
    $("bossHealthText").textContent=Math.ceil(boss.hp/boss.maxHp*100)+"%";
  } else {
    $("bossHud").classList.remove("show");
  }
}

function showInstructions() {
  const data=levels[level-1];
  $("instructionTitle").textContent="LEVEL "+level;
  $("worldName").textContent=data[1].toUpperCase();
  $("missionTitle").textContent=data[0];
  $("missionText").textContent=data[2]+".";
  $("objectiveText").textContent=data[2]+". Defeat enemies, avoid traps and reach the glowing exit.";
  showScreen("instruction");
}

$("chooseButton").onclick=showInstructions;
$("backButton").onclick=()=>showScreen("select");
$("startButton").onclick=startLevel;

function addPlatform(x,y,w,h=20) {
  platforms.push({x,y,w,h});
}

function addHazard(type,x,y,w,h,extra={}) {
  hazards.push({type,x,y,w,h,...extra});
}

function addEnemy(type,x,y) {
  enemies.push({
    type,x,y,w:type==="brute"?65:42,h:type==="brute"?65:45,
    hp:type==="brute"?4:2,maxHp:type==="brute"?4:2,
    speed:type==="brute"?1.25:1.8,
    attack:0,flash:0,dir:-1
  });
}

function addMissionObject(type,x,y) {
  levelObjects.push({type,x,y,w:36,h:42,done:false,phase:random(0,6)});
}

function createLevelLayout() {
  const type=levels[level-1][3];

  worldWidth=2300;
  missionTarget=type==="boss"?0:(type==="race"||type==="escape"?0:3);

  // Platforms: a new arrangement each level.
  addPlatform(0,GROUND,worldWidth,100);

  const count=5+(level%4);
  for(let i=0;i<count;i++) {
    const x=250+i*250;
    const y=410-(i%3)*62;
    addPlatform(x,y,110+(i%2)*35,18);
  }

  // Add different hazards by world.
  const worldIndex=Math.floor((level-1)/5);
  for(let i=0;i<7;i++) {
    const x=370+i*260;
    if(worldIndex===0) {
      addHazard("thorn",x,GROUND-32,45,32);
    } else if(worldIndex===1) {
      addHazard("icicle",x,220+(i%3)*55,32,45,{phase:i*1.7});
    } else if(worldIndex===2) {
      addHazard("sand",x,GROUND-24,65,24);
    } else if(worldIndex===3) {
      addHazard("bubble",x,300+(i%3)*45,38,38,{phase:i});
    } else if(worldIndex===4) {
      addHazard("ghostfire",x,GROUND-40,42,40,{phase:i});
    } else if(worldIndex===5) {
      addHazard("lava",x,GROUND-25,75,25);
    } else if(worldIndex===6) {
      addHazard("wind",x,250+(i%3)*55,55,30,{phase:i});
    } else {
      addHazard("laser",x,330+(i%2)*50,65,12,{phase:i});
    }
  }

  // Mission objects: keys, runes, pearls, relics, seals, parts.
  if(missionTarget>0) {
    const typeMap={
      rescue:"fairy",repair:"gear",rune:"rune",seal:"seal",
      key:"key",pearl:"pearl",treasure:"relic"
    };
    const objectType=typeMap[type]||"crystal";

    for(let i=0;i<missionTarget;i++) {
      addMissionObject(objectType,420+i*480,365-(i%2)*80);
    }
  }

  // Add enemies to every level, increasing difficulty gradually.
  const enemyCount=Math.min(2+Math.floor(level/5),7);
  for(let i=0;i<enemyCount;i++) {
    addEnemy(level%3===0 && i===0?"brute":"slime",550+i*270,GROUND-48);
  }

  // Boss every fifth level and the final level.
  if(level%5===0 || level===50) {
    const bossNames=[
      "FOREST GUARDIAN","ICE DRAGON","TEMPLE COLOSSUS",
      "OCEAN BEAST","SHADOW LORD","FIRE DRAGON",
      "SKY TITAN","CRYSTAL GUARDIAN","ROYAL DESTROYER","THE FINAL GUARDIAN"
    ];
    const bossIndex=Math.floor((level-1)/5);
    boss={
      name:bossNames[Math.min(bossIndex,9)],
      x:worldWidth-430,y:GROUND-120,w:110,h:120,
      hp:level===50?18:10+Math.floor(level/5)*2,
      maxHp:level===50?18:10+Math.floor(level/5)*2,
      attack:0,phase:0,flash:0,dir:-1
    };
    missionTarget=0;
  }

  // Exit gate
  exitGate={x:worldWidth-115,y:GROUND-100,w:75,h:100};
}

function startLevel() {
  if(animationId) cancelAnimationFrame(animationId);

  showScreen("game");
  playing=true;
  paused=false;
  elapsed=0;
  camera=0;
  checkpoint=100;
  screenShake=0;
  missionProgress=0;
  levelObjects=[];
  platforms=[];
  hazards=[];
  enemies=[];
  particles=[];
  boss=null;
  cooldown={sword:0,magic:0,shield:0,dodge:0};
  active={shield:0,dodge:0};
  doubleJumpUsed=false;

  player={
    x:100,y:GROUND-90,w:42,h:82,
    vx:0,vy:0,speed:4.5,
    facing:1,ground:false,
    health:100,attack:0,magicFlash:0,
    invincible:0,shield:0,anim:0
  };

  health=100;
  createLevelLayout();
  updateHUD();
  lastTime=0;
  animationId=requestAnimationFrame(gameLoop);
}

function rects(a,b) {
  return a.x<b.x+b.w && a.x+a.w>b.x &&
         a.y<b.y+b.h && a.y+a.h>b.y;
}

function spawnParticles(x,y,color,count=10) {
  for(let i=0;i<count;i++) {
    particles.push({
      x,y,
      vx:random(-4,4),
      vy:random(-5,2),
      life:random(18,35),
      max:35,
      size:random(3,7),
      color
    });
  }
}

function damagePlayer(amount,sourceX) {
  if(player.invincible>0 || active.shield>0 || active.dodge>0 || !playing) return;

  health-=amount;
  player.invincible=75;
  player.vy=-7;
  player.vx=sourceX<player.x?4:-4;
  screenShake=12;
  spawnParticles(player.x+20,player.y+35,"#ff667c",14);

  if(health<=0) {
    lives--;
    health=100;
    player.x=checkpoint;
    player.y=GROUND-player.h;
    player.vx=0;
    player.vy=0;
    player.invincible=110;
    updateHUD();

    if(lives<=0) {
      gameOver();
      return;
    }
  }
  updateHUD();
}

function attackSword() {
  if(!playing || paused || cooldown.sword>0) return;

  cooldown.sword=24;
  player.attack=13;
  const hit={
    x:player.facing===1?player.x+player.w:player.x-58,
    y:player.y+12,w:58,h:55
  };

  enemies.forEach(e=>{
    if(rects(hit,e)) hitEnemy(e,2);
  });

  if(boss && rects(hit,boss)) hitBoss(2);
}

function attackMagic() {
  if(!playing || paused || cooldown.magic>0) return;

  cooldown.magic=95;
  player.magicFlash=22;

  const projectile={
    x:player.x+(player.facing===1?player.w:0),
    y:player.y+35,
    vx:player.facing*9,
    life:75,
    radius:13
  };

  magicShots.push(projectile);
  spawnParticles(projectile.x,projectile.y,characters[selectedCharacter].power,8);
  updateHUD();
}

let magicShots=[];

function hitEnemy(e,damage) {
  e.hp-=damage;
  e.flash=8;
  e.x+=player.facing*20;
  score+=25;
  spawnParticles(e.x+e.w/2,e.y+20,"#ffd67a",9);

  if(e.hp<=0) {
    score+=100;
    spawnParticles(e.x+e.w/2,e.y+e.h/2,"#9bf5e7",18);
    enemies.splice(enemies.indexOf(e),1);
  }
  updateHUD();
}

function hitBoss(damage) {
  if(!boss) return;
  boss.hp-=damage;
  boss.flash=10;
  boss.x+=player.facing*12;
  score+=40;
  spawnParticles(boss.x+boss.w/2,boss.y+40,"#ffcf75",15);

  if(boss.hp<=0) {
    score+=1000;
    spawnParticles(boss.x+boss.w/2,boss.y+50,"#f5d98b",40);
    boss=null;
  }
  updateHUD();
}

function useShield() {
  if(!playing || paused || cooldown.shield>0) return;
  active.shield=100;
  cooldown.shield=260;
  updateHUD();
}

function dodge() {
  if(!playing || paused || cooldown.dodge>0) return;
  active.dodge=16;
  cooldown.dodge=110;
  player.vx=player.facing*13;
  player.invincible=Math.max(player.invincible,20);
  updateHUD();
}

function jump() {
  if(!playing || paused) return;

  if(player.ground) {
    player.vy=-15;
    player.ground=false;
    doubleJumpUsed=false;
  } else if(!doubleJumpUsed) {
    player.vy=-13;
    doubleJumpUsed=true;
    spawnParticles(player.x+20,player.y+player.h,"#9ceaff",8);
  }
}

function updatePlayer(dt) {
  const left=keys.a||keys.A||keys.ArrowLeft;
  const right=keys.d||keys.D||keys.ArrowRight;

  player.vx=0;
  if(left) {player.vx=-player.speed;player.facing=-1;}
  if(right) {player.vx=player.speed;player.facing=1;}

  if(active.dodge>0) {
    player.vx=player.facing*13;
    active.dodge-=dt;
  }

  player.x+=player.vx*dt;
  player.x=clamp(player.x,0,worldWidth-player.w);

  player.vy+=.65*dt;
  player.y+=player.vy*dt;
  player.ground=false;

  // Ground collision
  if(player.y+player.h>=GROUND) {
    player.y=GROUND-player.h;
    player.vy=0;
    player.ground=true;
    doubleJumpUsed=false;
  }

  // Platform landing
  platforms.forEach(p=>{
    const wasAbove=player.y+player.h-player.vy*dt<=p.y+8;
    if(player.vy>=0 && wasAbove &&
       player.x+player.w>p.x && player.x<p.x+p.w &&
       player.y+player.h>=p.y && player.y+player.h<=p.y+p.h+12) {
      player.y=p.y-player.h;
      player.vy=0;
      player.ground=true;
      doubleJumpUsed=false;
    }
  });

  if(player.invincible>0) player.invincible-=dt;
  if(player.attack>0) player.attack-=dt;
  if(player.magicFlash>0) player.magicFlash-=dt;
  if(active.shield>0) active.shield-=dt;

  Object.keys(cooldown).forEach(k=>cooldown[k]=Math.max(0,cooldown[k]-dt));

  // Falling off map
  if(player.y>H+100) damagePlayer(100,player.x);
}

function updateMagic(dt) {
  magicShots.forEach(s=>{
    s.x+=s.vx*dt;
    s.life-=dt;

    enemies.forEach(e=>{
      if(rects({x:s.x-12,y:s.y-12,w:24,h:24},e)) {
        hitEnemy(e,3);
        s.life=0;
      }
    });

    if(boss && rects({x:s.x-12,y:s.y-12,w:24,h:24},boss)) {
      hitBoss(2);
      s.life=0;
    }
  });

  magicShots=magicShots.filter(s=>s.life>0 && s.x>camera-50 && s.x<camera+W+50);
}

function updateEnemies(dt) {
  enemies.forEach(e=>{
    const distance=player.x-e.x;
    if(Math.abs(distance)<650) {
      e.dir=distance>0?1:-1;
      e.x+=e.dir*e.speed*dt;
    }

    e.x=clamp(e.x,0,worldWidth-e.w);

    if(e.flash>0)e.flash-=dt;
    e.attack-=dt;

    if(rects(player,e) && e.attack<=0) {
      damagePlayer(20,e.x);
      e.attack=65;
    }
  });
}

function updateBoss(dt) {
  if(!boss)return;

  boss.phase+=.035*dt;
  boss.attack-=dt;
  if(boss.flash>0)boss.flash-=dt;

  const distance=player.x-boss.x;
  boss.dir=distance>0?1:-1;

  if(Math.abs(distance)>150) {
    boss.x+=boss.dir*1.1*dt;
  }

  // Boss launches a dangerous energy wave periodically.
  if(boss.attack<=0) {
    hazards.push({
      type:"bosswave",
      x:boss.x+(boss.dir===1?boss.w:-70),
      y:GROUND-30,w:70,h:30,
      vx:boss.dir*5,life:120
    });
    boss.attack=130;
  }

  if(rects(player,boss)) {
    damagePlayer(30,boss.x);
  }
}

function updateHazards(dt) {
  hazards.forEach(h=>{
    if(h.phase!==undefined)h.phase+=.04*dt;

    if(h.type==="icicle" && !h.falling && Math.sin(h.phase)>0.92) {
      h.falling=true;
      h.vy=2;
    }

    if(h.falling) {
      h.y+=h.vy*dt;
      h.vy+=.25*dt;
    }

    if(h.type==="laser") {
      h.active=Math.sin(h.phase)>0.1;
    }

    if(h.type==="wind") {
      h.y+=Math.sin(h.phase)*1.4*dt;
    }

    if(h.type==="bosswave") {
      h.x+=h.vx*dt;
      h.life-=dt;
    }

    const activeHazard =
      h.type==="bosswave" ||
      h.type==="thorn" ||
      h.type==="icicle" && h.falling ||
      h.type==="sand" ||
      h.type==="lava" ||
      h.type==="ghostfire" ||
      h.type==="laser" && h.active ||
      h.type==="wind" && Math.sin(h.phase)>0.8;

    if(activeHazard && rects(player,h)) {
      damagePlayer(h.type==="bosswave"?25:15,h.x);
    }
  });

  hazards=hazards.filter(h=>h.type!=="bosswave" || h.life>0);
}

function updateMissionObjects() {
  levelObjects.forEach(o=>{
    if(o.done)return;
    o.phase+=.04;

    const box={x:o.x-8,y:o.y-10,w:o.w+16,h:o.h+20};
    if(rects(player,box)) {
      o.done=true;
      missionProgress++;
      score+=150;
      spawnParticles(o.x+18,o.y+18,"#a4f7ff",15);
      updateHUD();
    }
  });
}

function updateExit() {
  const requiredDone=missionProgress>=missionTarget;
  const bossDone=!boss;

  if(requiredDone && bossDone && rects(player,exitGate)) {
    completeLevel();
  }
}

function updateParticles(dt) {
  particles.forEach(p=>{
    p.x+=p.vx*dt;
    p.y+=p.vy*dt;
    p.vy+=.15*dt;
    p.life-=dt;
  });
  particles=particles.filter(p=>p.life>0);
}

function update(dt) {
  if(!playing || paused)return;

  elapsed+=dt;
  updatePlayer(dt);
  updateMagic(dt);
  updateEnemies(dt);
  updateBoss(dt);
  updateHazards(dt);
  updateMissionObjects();
  updateExit();
  updateParticles(dt);

  camera=clamp(player.x-350,0,worldWidth-W);
  screenShake=Math.max(0,screenShake-dt);
  updateHUD();

  if(levels[level-1][3]==="race" && elapsed>60*60) {
    damagePlayer(100,player.x);
    elapsed=0;
  }
}

function drawSky() {
  const worldIndex=Math.min(7,Math.floor((level-1)/5));
  const colors=palettes[worldIndex];
  const grad=ctx.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,colors[0]);
  grad.addColorStop(1,colors[1]);
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,W,H);

  // Stars and distant lights
  for(let i=0;i<60;i++) {
    const x=(i*197-camera*.12%W+W)%W;
    const y=(i*83)%320;
    ctx.fillStyle="#ffffff99";
    ctx.fillRect(x,y,2,2);
  }

  // Distant mountain silhouettes
  ctx.fillStyle="#11162b88";
  for(let i=0;i<10;i++) {
    const x=i*180-(camera*.18%180);
    ctx.beginPath();
    ctx.moveTo(x,GROUND);
    ctx.lineTo(x+90,210+(i%3)*45);
    ctx.lineTo(x+180,GROUND);
    ctx.fill();
  }

  // Environment decoration
  if(worldIndex===0 || worldIndex===6) {
    for(let i=0;i<10;i++) {
      const x=i*160-(camera*.4%160);
      ctx.fillStyle="#543a31";
      ctx.fillRect(x+30,360,18,160);
      ctx.fillStyle=worldIndex===0?"#1d6b51":"#6b9cb6";
      ctx.beginPath();
      ctx.arc(x+39,340,48,0,Math.PI*2);
      ctx.fill();
    }
  }

  if(worldIndex===1) {
    ctx.fillStyle="#e2f7ff88";
    for(let i=0;i<12;i++) {
      const x=i*110-(camera*.25%110);
      ctx.beginPath();
      ctx.moveTo(x,0);ctx.lineTo(x+18,65);ctx.lineTo(x+36,0);ctx.fill();
    }
  }

  if(worldIndex===3) {
    ctx.fillStyle="#5be6e955";
    for(let i=0;i<8;i++) {
      const x=(i*160-camera*.3%W+W)%W;
      ctx.beginPath();
      ctx.arc(x,150+(i%3)*75,25,0,Math.PI*2);
      ctx.fill();
    }
  }

  // Ground
  ctx.fillStyle=worldIndex===5?"#8e3a24":worldIndex===1?"#a4d7ed":colors[2];
  ctx.fillRect(0,GROUND,W,H-GROUND);
  ctx.fillStyle=worldIndex===5?"#ff8749":"#9bc77b";
  ctx.fillRect(0,GROUND,W,8);
}

function drawPlatforms() {
  platforms.forEach(p=>{
    const x=p.x-camera;
    if(x+p.w<0||x>W)return;

    ctx.fillStyle="#3c3048";
    ctx.fillRect(x,p.y,p.w,p.h);
    ctx.fillStyle="#c4a16a";
    ctx.fillRect(x,p.y,p.w,5);
    ctx.strokeStyle="#f0d5a1";
    ctx.strokeRect(x,p.y,p.w,p.h);
  });
}

function drawHazards() {
  hazards.forEach(h=>{
    const x=h.x-camera;
    if(x+h.w<0||x>W)return;

    if(h.type==="thorn") {
      ctx.fillStyle="#c4d2a3";
      for(let i=0;i<4;i++) {
        ctx.beginPath();
        ctx.moveTo(x+i*12,h.y+h.h);
        ctx.lineTo(x+i*12+6,h.y);
        ctx.lineTo(x+i*12+12,h.y+h.h);
        ctx.fill();
      }
    } else if(h.type==="icicle") {
      ctx.fillStyle="#c9f5ff";
      ctx.beginPath();
      ctx.moveTo(x,h.y);ctx.lineTo(x+h.w/2,h.y+h.h);ctx.lineTo(x+h.w,h.y);ctx.fill();
    } else if(h.type==="sand"||h.type==="lava") {
      ctx.fillStyle=h.type==="lava"?"#ff6538":"#d8a04f";
      ctx.fillRect(x,h.y,h.w,h.h);
      ctx.fillStyle="#ffe4a0";
      ctx.fillRect(x,h.y,h.w,4);
    } else if(h.type==="bubble") {
      ctx.strokeStyle="#b4ffff";
      ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(x+h.w/2,h.y+h.h/2,h.w/2,0,Math.PI*2);ctx.stroke();
    } else if(h.type==="ghostfire") {
      ctx.fillStyle="#bd72ff";
      ctx.shadowColor="#d9a0ff";
      ctx.shadowBlur=18;
      ctx.beginPath();ctx.arc(x+h.w/2,h.y+h.h/2,h.w/2,0,Math.PI*2);ctx.fill();
      ctx.shadowBlur=0;
    } else if(h.type==="wind") {
      ctx.strokeStyle="#b4efff";
      ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(x,h.y);ctx.quadraticCurveTo(x+30,h.y-25,x+h.w,h.y);ctx.stroke();
    } else if(h.type==="laser") {
      ctx.fillStyle="#ff385e";
      ctx.shadowColor="#ff385e";
      ctx.shadowBlur=18;
      ctx.fillRect(x,h.y,h.w,h.h);
      ctx.shadowBlur=0;
    } else if(h.type==="bosswave") {
      ctx.fillStyle="#ff5b6f";
      ctx.shadowColor="#ff596c";
      ctx.shadowBlur=15;
      ctx.fillRect(x,h.y,h.w,h.h);
      ctx.shadowBlur=0;
    }
  });
}

function drawObjects() {
  levelObjects.forEach(o=>{
    if(o.done)return;
    const x=o.x-camera;
    const y=o.y+Math.sin(o.phase)*7;

    const colors={
      fairy:"#ff9ee8",gear:"#f6c26b",rune:"#8cecff",
      seal:"#a1edff",key:"#ffe08b",pearl:"#b8f7ff",
      relic:"#d8a0ff",crystal:"#90f4ff"
    };

    ctx.save();
    ctx.shadowColor=colors[o.type]||"#fff";
    ctx.shadowBlur=22;
    ctx.fillStyle=colors[o.type]||"#fff";

    if(o.type==="fairy") {
      ctx.beginPath();ctx.ellipse(x+18,y+20,9,14,0,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.ellipse(x+5,y+12,7,12,-.6,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.ellipse(x+31,y+12,7,12,.6,0,Math.PI*2);ctx.fill();
    } else if(o.type==="gear") {
      ctx.beginPath();ctx.arc(x+18,y+20,15,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#46334c";
      ctx.beginPath();ctx.arc(x+18,y+20,6,0,Math.PI*2);ctx.fill();
    } else if(o.type==="key") {
      ctx.beginPath();ctx.arc(x+10,y+14,9,0,Math.PI*2);ctx.fill();
      ctx.fillRect(x+17,y+11,20,6);
      ctx.fillRect(x+29,y+11,5,13);
    } else {
      ctx.beginPath();
      ctx.moveTo(x+18,y);ctx.lineTo(x+36,y+20);
      ctx.lineTo(x+18,y+40);ctx.lineTo(x,y+20);
      ctx.closePath();ctx.fill();
    }
    ctx.restore();
  });
}

function drawEnemy(e) {
  const x=e.x-camera;
  ctx.save();

  ctx.fillStyle=e.flash>0?"#fff":e.type==="brute"?"#6e365e":"#62b78e";
  ctx.shadowColor=e.type==="brute"?"#d46cae":"#6cf5b4";
  ctx.shadowBlur=12;

  if(e.type==="brute") {
    ctx.fillRect(x+5,e.y+8,e.w-10,e.h-8);
    ctx.beginPath();
    ctx.moveTo(x+8,e.y+10);ctx.lineTo(x+15,e.y-12);ctx.lineTo(x+25,e.y+10);
    ctx.moveTo(x+e.w-8,e.y+10);ctx.lineTo(x+e.w-15,e.y-12);ctx.lineTo(x+e.w-25,e.y+10);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(x+e.w/2,e.y+e.h/2,e.w/2,e.h/2,0,0,Math.PI*2);
    ctx.fill();
  }

  ctx.shadowBlur=0;
  ctx.fillStyle="#fff";
  ctx.fillRect(x+12,e.y+15,6,6);
  ctx.fillRect(x+26,e.y+15,6,6);

  ctx.fillStyle="#3a2035";
  ctx.fillRect(x,e.y-9,e.w,4);
  ctx.fillStyle="#ff6678";
  ctx.fillRect(x,e.y-9,e.w*(e.hp/e.maxHp),4);
  ctx.restore();
}

function drawBoss() {
  if(!boss)return;
  const x=boss.x-camera;

  ctx.save();
  ctx.fillStyle=boss.flash>0?"#fff":"#58263f";
  ctx.shadowColor="#ff506b";
  ctx.shadowBlur=25;

  ctx.beginPath();
  ctx.ellipse(x+boss.w/2,boss.y+boss.h/2,boss.w/2,boss.h/2,0,0,Math.PI*2);
  ctx.fill();

  ctx.fillStyle="#d44e55";
  ctx.beginPath();
  ctx.moveTo(x+15,boss.y+20);ctx.lineTo(x+4,boss.y-25);ctx.lineTo(x+42,boss.y+12);
  ctx.moveTo(x+boss.w-15,boss.y+20);ctx.lineTo(x+boss.w-4,boss.y-25);ctx.lineTo(x+boss.w-42,boss.y+12);
  ctx.fill();

  ctx.shadowBlur=0;
  ctx.fillStyle="#ffed9d";
  ctx.fillRect(x+25,boss.y+38,12,9);
  ctx.fillRect(x+boss.w-37,boss.y+38,12,9);
  ctx.restore();
}

function drawPlayer() {
  const c=characters[selectedCharacter];
  const x=player.x-camera;
  const y=player.y;

  ctx.save();

  if(player.invincible>0 && Math.floor(player.invincible/5)%2===0) ctx.globalAlpha=.35;

  // Shield bubble
  if(active.shield>0) {
    ctx.strokeStyle="#8ceaff";
    ctx.lineWidth=4;
    ctx.shadowColor="#8ceaff";
    ctx.shadowBlur=18;
    ctx.beginPath();ctx.arc(x+21,y+40,48,0,Math.PI*2);ctx.stroke();
    ctx.shadowBlur=0;
  }

  // Hair
  ctx.fillStyle=c.hair;
  ctx.beginPath();ctx.ellipse(x+20,y+13,19,24,0,0,Math.PI*2);ctx.fill();

  // Face
  ctx.fillStyle=c.skin;
  ctx.beginPath();ctx.ellipse(x+21,y+18,14,17,0,0,Math.PI*2);ctx.fill();

  ctx.fillStyle=c.hair;
  ctx.beginPath();ctx.arc(x+20,y+9,16,Math.PI,Math.PI*2);ctx.fill();

  ctx.fillStyle="#251b2a";
  ctx.fillRect(x+15,y+18,3,3);
  ctx.fillRect(x+25,y+18,3,3);

  // Body
  ctx.fillStyle=c.dress;
  ctx.beginPath();
  ctx.moveTo(x+7,y+37);ctx.lineTo(x+34,y+37);
  ctx.lineTo(x+42,y+72);ctx.lineTo(x,y+72);ctx.closePath();
  ctx.fill();
  ctx.strokeStyle="#f6d48c";
  ctx.lineWidth=2;
  ctx.stroke();

  // Arms and legs
  ctx.strokeStyle=c.skin;
  ctx.lineWidth=8;
  ctx.beginPath();
  ctx.moveTo(x+7,y+44);ctx.lineTo(x-2,y+60);
  ctx.moveTo(x+34,y+44);ctx.lineTo(x+44,y+60);
  ctx.moveTo(x+11,y+72);ctx.lineTo(x+10,y+88);
  ctx.moveTo(x+30,y+72);ctx.lineTo(x+32,y+88);
  ctx.stroke();

  ctx.strokeStyle="#f3dfbd";
  ctx.lineWidth=6;
  ctx.beginPath();
  ctx.moveTo(x+4,y+90);ctx.lineTo(x+17,y+90);
  ctx.moveTo(x+27,y+90);ctx.lineTo(x+40,y+90);
  ctx.stroke();

  // Sword swing
  if(player.attack>0) {
    ctx.strokeStyle="#fff1ad";
    ctx.lineWidth=6;
    ctx.shadowColor="#ffe18a";
    ctx.shadowBlur=20;
    ctx.beginPath();
    const sx=x+(player.facing===1?42:-5);
    ctx.arc(sx,y+40,42,player.facing===1?-1.1:2.0,player.facing===1?1.1:4.2);
    ctx.stroke();
  }

  // Magic aura
  if(player.magicFlash>0) {
    ctx.fillStyle=c.power;
    ctx.shadowColor=c.power;
    ctx.shadowBlur=25;
    ctx.beginPath();ctx.arc(x+21,y+40,35,0,Math.PI*2);ctx.fill();
  }

  ctx.restore();
}

function drawMagicShots() {
  magicShots.forEach(s=>{
    ctx.save();
    ctx.fillStyle=characters[selectedCharacter].power;
    ctx.shadowColor=characters[selectedCharacter].power;
    ctx.shadowBlur=22;
    ctx.beginPath();ctx.arc(s.x-camera,s.y,s.radius,0,Math.PI*2);ctx.fill();
    ctx.restore();
  });
}

function drawExit() {
  const x=exitGate.x-camera;
  const ready=missionProgress>=missionTarget && !boss;

  ctx.save();
  ctx.shadowColor=ready?"#a0f6ff":"#765c9e";
  ctx.shadowBlur=ready?30:8;
  ctx.strokeStyle=ready?"#a7f5ff":"#806a9b";
  ctx.lineWidth=8;
  ctx.beginPath();ctx.ellipse(x+37,GROUND-48,35,48,0,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle=ready?"#8beaff44":"#45345488";
  ctx.fill();
  ctx.restore();

  if(!ready) {
    ctx.fillStyle="#fff0c0";
    ctx.font="12px Poppins";
    ctx.fillText("LOCKED",x+10,GROUND-108);
  }
}

function drawParticles() {
  particles.forEach(p=>{
    ctx.globalAlpha=clamp(p.life/p.max,0,1);
    ctx.fillStyle=p.color;
    ctx.fillRect(p.x-camera,p.y,p.size,p.size);
  });
  ctx.globalAlpha=1;
}

function draw() {
  ctx.save();

  if(screenShake>0) {
    ctx.translate(random(-screenShake,screenShake),random(-screenShake,screenShake));
  }

  drawSky();
  drawPlatforms();
  drawHazards();
  drawExit();
  drawObjects();
  enemies.forEach(drawEnemy);
  drawBoss();
  drawMagicShots();
  drawPlayer();
  drawParticles();

  ctx.restore();

  ctx.fillStyle="#fff";
  ctx.font="bold 16px Poppins";
  ctx.fillText(levels[level-1][0],22,30);

  const needed=missionTarget;
  ctx.font="12px Poppins";
  ctx.fillStyle="#e8dcf4";
  ctx.fillText("OBJECTIVES: "+missionProgress+" / "+needed,22,52);

  if(paused) {
    ctx.fillStyle="#080612cc";
    ctx.fillRect(0,0,W,H);
    ctx.textAlign="center";
    ctx.fillStyle="#f4d58e";
    ctx.font="bold 46px Cinzel";
    ctx.fillText("PAUSED",W/2,H/2);
    ctx.font="15px Poppins";
    ctx.fillStyle="#fff";
    ctx.fillText("Press ESC to continue",W/2,H/2+35);
    ctx.textAlign="left";
  }
}

function gameLoop(timestamp) {
  const dt=lastTime?Math.min((timestamp-lastTime)/16.67,2):1;
  lastTime=timestamp;
  if(playing) {
    update(dt);
    draw();
    animationId=requestAnimationFrame(gameLoop);
  }
}

function completeLevel() {
  if(!playing)return;
  playing=false;
  score+=500;
  updateHUD();

  $("resultEyebrow").textContent="VICTORY";
  $("messageTitle").textContent="MISSION COMPLETE!";
  $("messageText").textContent=
    levels[level-1][0]+" completed! You earned 500 bonus points. Your score: "+score;
  $("restartButton").textContent=level===50?"COMPLETE ADVENTURE":"NEXT LEVEL";
  $("messageOverlay").classList.add("show");
}

function gameOver() {
  playing=false;
  $("resultEyebrow").textContent="ADVENTURE ENDED";
  $("messageTitle").textContent="GAME OVER";
  $("messageText").textContent="You ran out of lives. Final score: "+score;
  $("restartButton").textContent="RESTART FROM LEVEL 1";
  $("messageOverlay").classList.add("show");
}

$("restartButton").onclick=()=>{
  $("messageOverlay").classList.remove("show");

  if(lives<=0 || level===50) {
    level=1;
    score=0;
    lives=5;
  } else {
    level++;
  }

  health=100;
  updateHUD();
  showInstructions();
};

$("menuButton").onclick=()=>{
  playing=false;
  if(animationId)cancelAnimationFrame(animationId);
  $("messageOverlay").classList.remove("show");
  showScreen("select");
};

$("pauseButton").onclick=()=>{
  if(playing)paused=!paused;
};

$("exitButton").onclick=()=>{
  playing=false;
  if(animationId)cancelAnimationFrame(animationId);
  $("messageOverlay").classList.remove("show");
  showScreen("select");
};

window.addEventListener("keydown",e=>{
  if(["ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();
  keys[e.key]=true;

  if(e.repeat)return;

  if(e.code==="Space")jump();
  if(e.key.toLowerCase()==="j")attackSword();
  if(e.key.toLowerCase()==="k")attackMagic();
  if(e.key==="Shift")dodge();
  if(e.key.toLowerCase()==="l")useShield();
  if(e.key==="Escape" && playing)paused=!paused;
});

window.addEventListener("keyup",e=>{
  keys[e.key]=false;
});

renderCharacters();
updateHUD();
