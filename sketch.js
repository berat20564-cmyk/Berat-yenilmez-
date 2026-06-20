let player;
let bullets = [];
let enemies = [];
let score = 0;
let currentWeapon = 0;
let weapons = [
  { name: "Normal", fireRate: 0, damage: 1 },
  { name: "Makinalı Tüfek", fireRate: 5, damage: 1 },
  { name: "Lazer", fireRate: 0, damage: 3 }
];
let fireCounter = 0;
let weaponChangeKey = false;
let isMobile = false;
let touchX = 0;
let touchY = 0;
let joystickX = 0;
let joystickY = 0;
let buttons = {};

function setup() {
  isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  
  if (isMobile) {
    createCanvas(windowWidth, windowHeight);
  } else {
    createCanvas(600, 400);
  }
  
  player = new Player();
  createButtons();
}

function draw() {
  background(50, 150, 50);
  
  // Skor ve Silah Bilgisi
  fill(255);
  textSize(isMobile ? 24 : 16);
  text("Skor: " + score, 20, 40);
  text("Silah: " + weapons[currentWeapon].name, 20, 80);
  
  if (!isMobile) {
    textSize(12);
    text("(E tuşu ile değiştir)", 20, 100);
  }
  
  // Oyuncu Kontrolü
  player.update(joystickX, joystickY, isMobile);
  player.show();
  
  // Silah değiştirme (Klavye)
  if (!isMobile && keyIsDown(69) && !weaponChangeKey) {
    currentWeapon = (currentWeapon + 1) % weapons.length;
    weaponChangeKey = true;
  }
  if (!keyIsDown(69)) {
    weaponChangeKey = false;
  }
  
  // Mermiler
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].update();
    bullets[i].show();
    
    for (let j = enemies.length - 1; j >= 0; j--) {
      if (bullets[i].hits(enemies[j])) {
        enemies[j].health -= weapons[currentWeapon].damage;
        if (enemies[j].health <= 0) {
          enemies.splice(j, 1);
          score += 10 * weapons[currentWeapon].damage;
        }
        bullets.splice(i, 1);
        break;
      }
    }
  }
  
  // Düşmanlar
  if (frameCount % 60 === 0) {
    enemies.push(new Enemy());
  }
  
  for (let enemy of enemies) {
    enemy.update(player.x, player.y);
    enemy.show();
    
    if (dist(player.x, player.y, enemy.x, enemy.y) < 25) {
      fill(255, 0, 0);
      textSize(isMobile ? 48 : 40);
      textAlign(CENTER);
      text("OYUN BİTTİ", width/2, height/2);
      noLoop();
    }
  }
  
  // Mobil UI göster
  if (isMobile) {
    drawMobileUI();
    updateButtons();
  }
  
  fireCounter++;
}

function createButtons() {
  if (isMobile) {
    let buttonSize = 60;
    let padding = 15;
    
    // Sol alt - Joystick alanı
    buttons.joystick = {
      x: padding + 80,
      y: height - padding - 80,
      r: 80,
      active: false
    };
    
    // Sağ alt - Ateş butonu
    buttons.fire = {
      x: width - padding - 50,
      y: height - padding - 80,
      w: 90,
      h: 90,
      active: false
    };
    
    // Üst sağ - Silah değiştir
    buttons.weapon = {
      x: width - padding - 50,
      y: padding + 30,
      w: 90,
      h: 60,
      active: false
    };
  }
}

function updateButtons() {
  // Joystick güncelle
  if (buttons.joystick.active) {
    let dx = touchX - buttons.joystick.x;
    let dy = touchY - buttons.joystick.y;
    let d = sqrt(dx * dx + dy * dy);
    
    if (d > buttons.joystick.r) {
      d = buttons.joystick.r;
    }
    
    joystickX = (dx / buttons.joystick.r) * 3;
    joystickY = (dy / buttons.joystick.r) * 3;
  } else {
    joystickX = 0;
    joystickY = 0;
  }
}

function drawMobileUI() {
  let buttonSize = 60;
  let padding = 15;
  
  // Joystick çiz
  fill(100, 100, 100, 150);
  circle(buttons.joystick.x, buttons.joystick.y, buttons.joystick.r * 2);
  fill(0, 150, 255, 200);
  circle(buttons.joystick.x + joystickX * 15, buttons.joystick.y + joystickY * 15, 40);
  
  // Ateş butonu
  fill(255, 100, 100, 200);
  rect(buttons.fire.x - buttons.fire.w/2, buttons.fire.y - buttons.fire.h/2, 
       buttons.fire.w, buttons.fire.h, 10);
  fill(255);
  textSize(14);
  textAlign(CENTER, CENTER);
  text("ATEŞ\nET", buttons.fire.x, buttons.fire.y);
  
  // Silah değiştir butonu
  fill(100, 200, 100, 200);
  rect(buttons.weapon.x - buttons.weapon.w/2, buttons.weapon.y - buttons.weapon.h/2,
       buttons.weapon.w, buttons.weapon.h, 10);
  fill(255);
  textSize(12);
  textAlign(CENTER, CENTER);
  text("SİLAH\nDEĞİŞTİR", buttons.weapon.x, buttons.weapon.y);
}

function touchStarted() {
  if (!isMobile) return;
  
  touchX = touches[0].x;
  touchY = touches[0].y;
  
  // Joystick tespiti
  let d = dist(touchX, touchY, buttons.joystick.x, buttons.joystick.y);
  if (d < buttons.joystick.r + 40) {
    buttons.joystick.active = true;
  }
  
  // Ateş butonu tespiti
  if (touchX > buttons.fire.x - buttons.fire.w/2 &&
      touchX < buttons.fire.x + buttons.fire.w/2 &&
      touchY > buttons.fire.y - buttons.fire.h/2 &&
      touchY < buttons.fire.y + buttons.fire.h/2) {
    buttons.fire.active = true;
    fire();
  }
  
  // Silah değiştir tespiti
  if (touchX > buttons.weapon.x - buttons.weapon.w/2 &&
      touchX < buttons.weapon.x + buttons.weapon.w/2 &&
      touchY > buttons.weapon.y - buttons.weapon.h/2 &&
      touchY < buttons.weapon.y + buttons.weapon.h/2) {
    currentWeapon = (currentWeapon + 1) % weapons.length;
  }
  
  return false;
}

function touchMoved() {
  if (!isMobile || !buttons.joystick.active) return;
  
  touchX = touches[0].x;
  touchY = touches[0].y;
  return false;
}

function touchEnded() {
  if (!isMobile) return;
  
  buttons.joystick.active = false;
  buttons.fire.active = false;
  joystickX = 0;
  joystickY = 0;
  return false;
}

function mousePressed() {
  if (isMobile) return false;
  
  fire();
  return false;
}

function fire() {
  let angle;
  
  if (isMobile) {
    angle = atan2(height/2 - player.y, width/2 - player.x);
  } else {
    angle = atan2(mouseY - player.y, mouseX - player.x);
  }
  
  if (currentWeapon === 0) {
    bullets.push(new Bullet(player.x, player.y, angle, "normal"));
  } 
  else if (currentWeapon === 1) {
    bullets.push(new Bullet(player.x, player.y, angle - 0.3, "gun"));
    bullets.push(new Bullet(player.x, player.y, angle, "gun"));
    bullets.push(new Bullet(player.x, player.y, angle + 0.3, "gun"));
  } 
  else if (currentWeapon === 2) {
    bullets.push(new Bullet(player.x, player.y, angle, "laser"));
  }
}

class Player {
  constructor() {
    this.x = width / 2;
    this.y = height / 2;
    this.speed = 3;
  }
  
  update(joyX, joyY, isMobile) {
    if (isMobile) {
      this.x += joyX;
      this.y += joyY;
    } else {
      if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) this.x -= this.speed;
      if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) this.x += this.speed;
      if (keyIsDown(87) || keyIsDown(UP_ARROW)) this.y -= this.speed;
      if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) this.y += this.speed;
    }
    
    this.x = constrain(this.x, 15, width - 15);
    this.y = constrain(this.y, 15, height - 15);
  }
  
  show() {
    fill(0, 0, 255);
    ellipse(this.x, this.y, 30, 30);
  }
}

class Bullet {
  constructor(x, y, angle, type) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.type = type;
    
    if (type === "normal") {
      this.speed = 7;
      this.size = 8;
      this.color = [255, 255, 0];
    } 
    else if (type === "gun") {
      this.speed = 9;
      this.size = 6;
      this.color = [200, 100, 0];
    } 
    else if (type === "laser") {
      this.speed = 12;
      this.size = 4;
      this.color = [255, 0, 0];
    }
  }
  
  update() {
    this.x += cos(this.angle) * this.speed;
    this.y += sin(this.angle) * this.speed;
  }
  
  show() {
    fill(...this.color);
    ellipse(this.x, this.y, this.size, this.size);
  }
  
  hits(enemy) {
    let d = dist(this.x, this.y, enemy.x, enemy.y);
    return d < 19;
  }
}

class Enemy {
  constructor() {
    if (random(1) < 0.5) {
      this.x = random(1) < 0.5 ? 0 : width;
      this.y = random(height);
    } else {
      this.x = random(width);
      this.y = random(1) < 0.5 ? 0 : height;
    }
    this.speed = 1.5;
    this.health = 1;
  }
  
  update(targetX, targetY) {
    let angle = atan2(targetY - this.y, targetX - this.x);
    this.x += cos(angle) * this.speed;
    this.y += sin(angle) * this.speed;
  }
  
  show() {
    fill(255, 0, 0);
    ellipse(this.x, this.y, 24, 24);
  }
}

function windowResized() {
  if (isMobile) {
    resizeCanvas(windowWidth, windowHeight);
    createButtons();
  }
}