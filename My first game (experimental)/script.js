const game = document.getElementById("game")
const player = document.getElementById("player")

const ammoText = document.getElementById("ammo")
const maxAmmoText = document.getElementById("maxAmmo")
const timerText = document.getElementById("timer")
const lifeText = document.getElementById("life")
const killsText = document.getElementById("kills")

const minimap = document.getElementById("minimap")

let playerX = window.innerWidth/2
let playerY = window.innerHeight/2

let speed = 5

let keys = {}
let mouseX = 0
let mouseY = 0

let bullets = []
let enemies = []

let ammoBoxes = []
let healthBoxes = []

let ammo = 30
let maxAmmo = 30

let playerHP = 100
let maxHP = 100

let kills = 0
let gameTime = 0

// metralleta
let isShooting = false
let shootInterval
let fireRate = 120

ammoText.textContent = ammo
maxAmmoText.textContent = maxAmmo
lifeText.textContent = playerHP

// CONTROLES

document.addEventListener("keydown", e=>{
keys[e.key]=true
if(e.key==="r"||e.key==="R") reload()
})

document.addEventListener("keyup", e=>keys[e.key]=false)

document.addEventListener("mousemove", e=>{
mouseX=e.clientX
mouseY=e.clientY
})

// DISPARO AUTOMATICO

document.addEventListener("mousedown", ()=>{

if(!isShooting){
isShooting=true
shoot()
shootInterval=setInterval(shoot,fireRate)
}

})

document.addEventListener("mouseup",stopShoot)
document.addEventListener("mouseleave",stopShoot)

function stopShoot(){
isShooting=false
clearInterval(shootInterval)
}

// DISPARO

function shoot(){

if(ammo<=0) return

ammo--
ammoText.textContent=ammo

let bullet=document.createElement("div")
bullet.className="bullet"

bullet.x=playerX+16
bullet.y=playerY+16

let dx=mouseX-bullet.x
let dy=mouseY-bullet.y
let dist=Math.sqrt(dx*dx+dy*dy)

bullet.vx=(dx/dist)*10
bullet.vy=(dy/dist)*10

bullet.style.left=bullet.x+"px"
bullet.style.top=bullet.y+"px"

game.appendChild(bullet)
bullets.push(bullet)

}

// RECARGA

function reload(){

setTimeout(()=>{
ammo=maxAmmo
ammoText.textContent=ammo
},2000)

}

// SPAWN ENEMIGOS

function spawnEnemy(){

let e=document.createElement("div")
e.className="enemy"

e.x=Math.random()*window.innerWidth
e.y=-20

e.speed=1+Math.random()*1.5+gameTime*0.03
e.smart=Math.random()<0.3

e.style.left=e.x+"px"
e.style.top=e.y+"px"

game.appendChild(e)
enemies.push(e)

}

// SPAWN MASIVO

setInterval(()=>{

let amount=1+Math.floor(gameTime/20)

for(let i=0;i<amount;i++){
spawnEnemy()
}

},1000)

// SPAWN CAJAS

function spawnLoot(){

let box=document.createElement("div")

box.x=Math.random()*window.innerWidth
box.y=Math.random()*window.innerHeight

if(Math.random()<0.5){

box.className="ammoBox"
box.ammo=15
ammoBoxes.push(box)

}else{

box.className="healthBox"
box.heal=20
healthBoxes.push(box)

}

box.style.left=box.x+"px"
box.style.top=box.y+"px"

game.appendChild(box)

}

setInterval(spawnLoot,15000)

// MINIMAP

function updateMinimap(){

if(!minimap) return

minimap.innerHTML=""

let mapW=minimap.clientWidth
let mapH=minimap.clientHeight

let scaleX=mapW/window.innerWidth
let scaleY=mapH/window.innerHeight

let p=document.createElement("div")
p.className="minimapDot"
p.style.background="cyan"

p.style.left=(playerX*scaleX)+"px"
p.style.top=(playerY*scaleY)+"px"

minimap.appendChild(p)

for(let e of enemies){

let dot=document.createElement("div")
dot.className="minimapDot"
dot.style.background="red"

dot.style.left=(e.x*scaleX)+"px"
dot.style.top=(e.y*scaleY)+"px"

minimap.appendChild(dot)

}

}

// GAME LOOP

function gameLoop(){

// MOVIMIENTO

if(keys["w"]) playerY-=speed
if(keys["s"]) playerY+=speed
if(keys["a"]) playerX-=speed
if(keys["d"]) playerX+=speed

playerX=Math.max(0,Math.min(window.innerWidth-32,playerX))
playerY=Math.max(0,Math.min(window.innerHeight-32,playerY))

player.style.left=playerX+"px"
player.style.top=playerY+"px"

// BALAS

for(let i=bullets.length-1;i>=0;i--){

let b=bullets[i]

b.x+=b.vx
b.y+=b.vy

b.style.left=b.x+"px"
b.style.top=b.y+"px"

if(
b.x<0||
b.x>window.innerWidth||
b.y<0||
b.y>window.innerHeight
){
b.remove()
bullets.splice(i,1)
}

}

// ENEMIGOS

for(let i=enemies.length-1;i>=0;i--){

let e=enemies[i]

let dx=playerX-e.x
let dy=playerY-e.y
let dist=Math.sqrt(dx*dx+dy*dy)

let vx=dx/dist
let vy=dy/dist

let side=(i%2===0)?1:-1
vx+=side*0.5
vy-=side*0.5

e.x+=vx*e.speed
e.y+=vy*e.speed

e.style.left=e.x+"px"
e.style.top=e.y+"px"

// daño jugador

if(dist<35){

playerHP-=1
lifeText.textContent=playerHP

if(playerHP<=0){
alert("GAME OVER")
location.reload()
}

}

// impacto bala

for(let j=bullets.length-1;j>=0;j--){

let b=bullets[j]

let dx=b.x-e.x
let dy=b.y-e.y
let d=Math.sqrt(dx*dx+dy*dy)

if(d<35){

e.remove()
b.remove()

enemies.splice(i,1)
bullets.splice(j,1)

kills++
killsText.textContent=kills

if(Math.random()<0.3) spawnLoot()

break

}

}

}

// AUTO PICKUP MUNICION

for(let i=ammoBoxes.length-1;i>=0;i--){

let box=ammoBoxes[i]

let dx=playerX-box.x
let dy=playerY-box.y
let dist=Math.sqrt(dx*dx+dy*dy)

// magnetismo
if(dist<150){

box.x+=dx*0.1
box.y+=dy*0.1

box.style.left=box.x+"px"
box.style.top=box.y+"px"

}

// recoger
if(dist<35){

ammo+=box.ammo
if(ammo>maxAmmo) ammo=maxAmmo

ammoText.textContent=ammo

box.remove()
ammoBoxes.splice(i,1)

}

}

// AUTO PICKUP VIDA

for(let i=healthBoxes.length-1;i>=0;i--){

let box=healthBoxes[i]

let dx=playerX-box.x
let dy=playerY-box.y
let dist=Math.sqrt(dx*dx+dy*dy)

if(dist<150){

box.x+=dx*0.1
box.y+=dy*0.1

box.style.left=box.x+"px"
box.style.top=box.y+"px"

}

if(dist<35){

playerHP+=box.heal
if(playerHP>maxHP) playerHP=maxHP

lifeText.textContent=playerHP

box.remove()
healthBoxes.splice(i,1)

}

}

updateMinimap()

requestAnimationFrame(gameLoop)

}

gameLoop()

// TIMER

setInterval(()=>{
gameTime++
timerText.textContent=gameTime
},1000)

// ===============================
// 💾 GUARDAR / CARGAR PARTIDA
// ===============================

async function saveSlot(slot){
    let time = gameTime
    let killsVal = kills

    if(window.save_game){
        await window.save_game(slot, time, killsVal)
        alert("Partida guardada en slot " + slot)
    } else {
        alert("PyScript aún no está listo")
    }
}

async function loadSlot(slot){
    if(window.load_game){
        let data = await window.load_game(slot)

        gameTime = data.time
        kills = data.kills

        timerText.textContent = gameTime
        killsText.textContent = kills

        alert("Partida cargada del slot " + slot)
    } else {
        alert("PyScript aún no está listo")
    }
}