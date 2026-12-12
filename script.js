// =====================================================
//  HİKÂYE ZİNCİRİ
//  Arkadaşlarla sırayla boşluk doldurarak ortak hikâye yazma oyunu.
//
//  Nasıl çalışır?
//  - Odayı kuran kişi (oda sahibi) oyunun "hakemi"dir: oyunun durumunu o tutar.
//  - Diğer oyuncular PeerJS ile doğrudan oda sahibinin tarayıcısına bağlanır.
//  - Biri cevap yazınca oda sahibine gönderir, oda sahibi yeni durumu herkese yollar.
// =====================================================


// =====================================================
// 1) CÜMLE ŞABLONLARI
// =====================================================
//  ___      : sırası gelen oyuncunun dolduracağı boşluk
//  {kisi}   : daha önce yazılmış bir cevap buraya otomatik gelir
//  kaydet   : bu boşluğa yazılan cevabın türü. Sonraki cümleler bu türü kullanır.
//
//  Örnek: "Bugün kafeye gittim ve köşedeki masada ___ oturuyordu."
//         Oyuncu "Furkan" yazarsa Furkan bir "kisi" olarak kaydedilir ve
//         sonraki cümle "Furkan köşede sessizce ___ yapıyordu." olabilir.

// Hikâyenin ilk cümlesi bunlardan biri olur
const baslangicCumleleri = [
  { metin: "Bugün kafeye gittim ve köşedeki masada ___ oturuyordu.", kaydet: "kisi" },
  { metin: "Pazar sabahı kapı çaldı. Açtım ve karşımda ___ duruyordu.", kaydet: "kisi" },
  { metin: "Okulda bugün çok tuhaf bir şey oldu: sınıfa ___ girdi.", kaydet: "kisi" },
  { metin: "Sabah uyandığımda yastığımın altında ___ vardı.", kaydet: "nesne" },
  { metin: "Parkta yürürken bankın üstünde ___ buldum.", kaydet: "nesne" }
];

// Ortadaki cümleler: önceki cevaplarla devam eder
const ortaCumleler = [
  // Bir kişiyle devam edenler
  { metin: "{kisi} köşede sessizce ___ yapıyordu.", kaydet: "aktivite" },
  { metin: "{kisi} bana dönüp \"___\" dedi.", kaydet: "soz" },
  { metin: "{kisi} cebinden yavaşça ___ çıkardı.", kaydet: "nesne" },
  { metin: "{kisi} ile hemen yola çıktık. Gideceğimiz yer: ___.", kaydet: "yer" },
  { metin: "Meğer {kisi} aslında gizli bir ___ çıktı.", kaydet: "meslek" },
  { metin: "{kisi} kulağıma eğilip ___ hakkında bir sır verdi.", kaydet: "nesne" },

  // Bir etkinlikle devam edenler
  { metin: "Ama {aktivite} yaparken bir anda ___ ortaya çıktı.", kaydet: "kisi" },
  { metin: "{aktivite} bitince hep birlikte ___ yemeye gittik.", kaydet: "yiyecek" },

  // Bir eşyayla devam edenler
  { metin: "{nesne} birden titremeye başladı ve içinden ___ çıktı.", kaydet: "kisi" },
  { metin: "{nesne} üzerinde küçük harflerle \"___\" yazıyordu.", kaydet: "soz" },

  // Bir sözle devam edenler
  { metin: "\"{soz}\" sözünü duyan herkes donup kaldı. Kalabalığın arasından ___ öne çıktı.", kaydet: "kisi" },
  { metin: "\"{soz}\" ne demekti? Bunu ancak ___ bilebilirdi.", kaydet: "kisi" },

  // Bir yerle devam edenler
  { metin: "Sonunda {yer} denen yere vardık. Orada bizi ___ bekliyordu.", kaydet: "kisi" },
  { metin: "{yer} yolunda arabamız bozuldu ve yolun kenarında ___ bulduk.", kaydet: "nesne" },

  // Bir yiyecekle devam edenler
  { metin: "{yiyecek} o kadar lezzetliydi ki ___ bile kıskandı.", kaydet: "kisi" },
  { metin: "Tam {yiyecek} yiyecekken masaya ___ düştü.", kaydet: "nesne" },

  // Bir meslekle devam edenler
  { metin: "Bir {meslek} olarak ilk işi bize ___ göstermek oldu.", kaydet: "nesne" },
  { metin: "{meslek} olmanın tek bir kuralı vardı: \"___\".", kaydet: "soz" }
];

// Hikâyenin son cümlesi bunlardan biri olur
const sonCumleler = [
  { metin: "En sonunda {kisi} gülümsedi ve ___.", kaydet: "son" },
  { metin: "Ve {nesne} hâlâ bende duruyor, çünkü ___.", kaydet: "son" },
  { metin: "O günden sonra hiçbir şey eskisi gibi olmadı, çünkü ___.", kaydet: "son" },
  { metin: "Hikâyenin sonunda hepimiz ___.", kaydet: "son" }
];

// Boşluğun altında çıkan, ne yazılması gerektiğini anlatan ipuçları
const ipuclari = {
  kisi: "Bir kişi ya da hayvan yaz (ör. Furkan, yaşlı bir balıkçı, konuşan bir kedi)",
  nesne: "Bir eşya yaz (ör. bir harita, eski bir saat, altın bir anahtar)",
  aktivite: "Bir etkinlik yaz (ör. ödev, yoga, resim)",
  soz: "Birinin söylediği bir cümle yaz",
  yer: "Bir yer adı yaz (ör. Paris, uzay, mahalle bakkalı)",
  yiyecek: "Bir yiyecek yaz (ör. pizza, lahmacun, dondurma)",
  meslek: "Bir meslek yaz (ör. ajan, sihirbaz, astronot)",
  son: "Hikâyeyi bitir!"
};


// =====================================================
// 2) UYGULAMANIN DEĞİŞKENLERİ
// =====================================================
const ODA_ONEKI = "hikaye-zinciri-"; // PeerJS'te odaları ayırt etmek için ön ek
const KOD_HARFLERI = "ABCDEFGHJKLMNPRSTUVYZ"; // karışabilecek harfler (I, O) yok

let peer = null;           // PeerJS bağlantı nesnesi
let benimId = null;        // bu tarayıcının kimliği
let benimAdim = "";
let odaSahibiMiyim = false;
let misafirler = {};       // (sadece oda sahibi) oyuncuId -> bağlantı
let odaBaglantisi = null;  // (sadece misafir) oda sahibine olan bağlantı

// Oyunun ortak durumu. Oda sahibi değiştirir, herkes aynısını görür.
let durum = null;

// Bu oyuncunun verdiği puanlar: { cümleNumarası: yıldız }
let benimPuanlarim = {};
let puanlananOyun = null;

// Ekranı gereksiz yere yeniden çizmemek için
let cizilenCumleSayisi = 0;
let cizilenAktifAnahtar = "";


// =====================================================
// 3) YARDIMCI FONKSİYONLAR
// =====================================================
const $ = id => document.getElementById(id);

function rastgele(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

function kodUret() {
  let kod = "";
  for (let i = 0; i < 4; i++) kod += rastgele(KOD_HARFLERI);
  return kod;
}

// Cümlenin ilk harfini Türkçe kurallarına göre büyütür (i -> İ)
function ilkHarfBuyuk(metin) {
  return metin.charAt(0).toLocaleUpperCase("tr-TR") + metin.slice(1);
}

// Oyuncunun yazdığını temizler: boşluklar, sondaki nokta, tırnaklar
function cevabiTemizle(metin) {
  return String(metin)
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["“”]+|["“”]+$/g, "")
    .replace(/[.]+$/, "")
    .slice(0, 60)
    .trim();
}

// Bir şablonun hangi önceki cevaplara ihtiyaç duyduğunu bulur: "{kisi} ..." -> ["kisi"]
function gerekenler(sablon) {
  return [...sablon.metin.matchAll(/\{(\w+)\}/g)].map(eslesme => eslesme[1]);
}

function bildirim(mesaj) {
  const kutu = $("bildirim");
  kutu.textContent = mesaj;
  kutu.classList.add("goster");
  clearTimeout(kutu.zamanlayici);
  kutu.zamanlayici = setTimeout(() => kutu.classList.remove("goster"), 2200);
}

function girisMesaji(metin, hataMi = false) {
  $("girisMesaji").textContent = metin;
  $("girisMesaji").classList.toggle("hata", hataMi);
}

// Bir cümleyi ekranda gösterilecek HTML parçasına çevirir.
// Oyuncuların yazdıkları textContent ile eklenir, böylece kimse koda HTML sokamaz.
function cumleElemani(cumle) {
  const kap = document.createElement("span");
  const cevap = document.createElement("span");
  cevap.className = "cevap";
  cevap.textContent = cumle.cevap;
  cevap.title = cumle.yazanAd + " yazdı";
  kap.append(cumle.once, cevap, cumle.sonra + " ");
  return kap;
}

function cumleMetni(cumle) {
  return cumle.once + cumle.cevap + cumle.sonra;
}


// =====================================================
// 4) ODA SAHİBİ (HOST) TARAFI
// =====================================================
function odaKur() {
  benimAdim = cevabiTemizle($("adGirdisi").value);
  if (!benimAdim) return girisMesaji("Önce adını yaz.", true);

  girisMesaji("Oda kuruluyor…");
  const kod = kodUret();
  peer = new Peer(ODA_ONEKI + kod);

  peer.on("open", id => {
    benimId = id;
    odaSahibiMiyim = true;
    durum = {
      kod: kod,
      odaSahibiId: id,
      asama: "lobi",          // lobi -> oyun -> puanlama -> sonuc
      oyunNo: 0,
      turSayisi: Number($("turSecimi").value),
      oyuncular: [{ id: id, ad: benimAdim }],
      cumleler: [],           // yazılmış cümleler
      aktif: null,            // şu an doldurulacak cümle
      siraIndex: 0,           // sıradaki oyuncunun numarası
      hafiza: {},             // tür -> son yazılan cevap (ör. kisi: "Furkan")
      sonTur: null,           // en son yazılan cevabın türü
      kullanilanlar: [],      // tekrar etmesin diye kullanılan şablonlar
      puanlar: {},            // oyuncuId -> { cümleNo: yıldız }
      puanlayanlar: []        // puanlarını gönderenler
    };
    peer.on("connection", misafirGeldi);
    ekraniCiz();
  });

  peer.on("error", hata => {
    if (hata.type === "unavailable-id") {
      // Aynı kod başkasında varsa yenisini dene
      peer.destroy();
      odaKur();
    } else {
      girisMesaji("Bağlantı hatası: " + hata.type, true);
    }
  });
}

// Yeni bir oyuncu bağlandığında
function misafirGeldi(baglanti) {
  baglanti.on("data", mesaj => misafirMesaji(baglanti.peer, mesaj));
  baglanti.on("close", () => oyuncuAyrildi(baglanti.peer));
  baglanti.on("error", () => oyuncuAyrildi(baglanti.peer));
  misafirler[baglanti.peer] = baglanti;
}

// Misafirlerden gelen mesajları işler
function misafirMesaji(oyuncuId, mesaj) {
  if (mesaj.tip === "katil") {
    const ad = cevabiTemizle(mesaj.ad).slice(0, 16) || "İsimsiz";
    if (!durum.oyuncular.some(o => o.id === oyuncuId)) {
      durum.oyuncular.push({ id: oyuncuId, ad: ad });
    }
    herkeseGonder();
  } else if (mesaj.tip === "cevap") {
    cevapGeldi(oyuncuId, mesaj.metin);
  } else if (mesaj.tip === "puanlar") {
    puanlarGeldi(oyuncuId, mesaj.puanlar);
  }
}

function oyuncuAyrildi(oyuncuId) {
  delete misafirler[oyuncuId];
  const sira = durum.oyuncular.findIndex(o => o.id === oyuncuId);
  if (sira === -1) return;

  durum.oyuncular.splice(sira, 1);
  // Sıra ayrılan kişiden sonra geliyorsa bir geri kaydır
  if (sira < durum.siraIndex) durum.siraIndex--;
  if (durum.siraIndex >= durum.oyuncular.length) durum.siraIndex = 0;

  if (durum.asama === "puanlama") herkesPuanladiMi();
  herkeseGonder();
}

// Güncel durumu tüm misafirlere gönderir ve kendi ekranını yeniler
function herkeseGonder() {
  for (const id in misafirler) {
    if (misafirler[id].open) misafirler[id].send({ tip: "durum", durum: durum });
  }
  ekraniCiz();
}

// ----- Oyun mantığı (sadece oda sahibinde çalışır) -----
function oyunuBaslat() {
  durum.asama = "oyun";
  durum.oyunNo++;
  durum.cumleler = [];
  durum.hafiza = {};
  durum.sonTur = null;
  durum.kullanilanlar = [];
  durum.puanlar = {};
  durum.puanlayanlar = [];
  durum.siraIndex = 0;
  durum.aktif = yeniCumleSec();
  herkeseGonder();
}

// Sıradaki boşluklu cümleyi seçer
function yeniCumleSec() {
  const yazilan = durum.cumleler.length;
  let havuz;
  if (yazilan === 0) havuz = baslangicCumleleri;
  else if (yazilan === durum.turSayisi - 1) havuz = sonCumleler;
  else havuz = ortaCumleler;

  // Sadece ihtiyaç duyduğu cevaplar daha önce yazılmış olan şablonlar kullanılabilir
  const uygunlar = havuz.filter(s => gerekenler(s).every(tur => durum.hafiza[tur]));

  // Daha önce kullanılmamış olanları tercih et
  let adaylar = uygunlar.filter(s => !durum.kullanilanlar.includes(s.metin));
  if (adaylar.length === 0) adaylar = uygunlar;

  // En önemlisi: bir önceki cevapla başlayan cümleleri tercih et
  const devamEdenler = adaylar.filter(s => gerekenler(s).includes(durum.sonTur));
  if (devamEdenler.length > 0) adaylar = devamEdenler;

  const sablon = rastgele(adaylar);
  durum.kullanilanlar.push(sablon.metin);

  // {kisi} gibi yerlere önceki cevapları koy
  let metin = sablon.metin.replace(/\{(\w+)\}/g, (_, tur) => durum.hafiza[tur]);
  metin = ilkHarfBuyuk(metin);

  // Cümleyi boşluktan ikiye böl: "boşluktan önce" + "boşluktan sonra"
  const [once, sonra] = metin.split("___");
  return { once: once, sonra: sonra, tur: sablon.kaydet };
}

function cevapGeldi(oyuncuId, metin) {
  if (durum.asama !== "oyun") return;
  const siradaki = durum.oyuncular[durum.siraIndex];
  if (!siradaki || siradaki.id !== oyuncuId) return; // sırası olmayan yazamaz

  const cevap = cevabiTemizle(metin);
  if (!cevap) return;

  durum.cumleler.push({
    once: durum.aktif.once,
    cevap: cevap,
    sonra: durum.aktif.sonra,
    yazanId: siradaki.id,
    yazanAd: siradaki.ad
  });
  durum.hafiza[durum.aktif.tur] = cevap;
  durum.sonTur = durum.aktif.tur;

  if (durum.cumleler.length >= durum.turSayisi) {
    // Hikâye bitti, puanlamaya geç
    durum.asama = "puanlama";
    durum.aktif = null;
  } else {
    durum.siraIndex = (durum.siraIndex + 1) % durum.oyuncular.length;
    durum.aktif = yeniCumleSec();
  }
  herkeseGonder();
}

function puanlarGeldi(oyuncuId, puanlar) {
  if (durum.asama !== "puanlama" || durum.puanlayanlar.includes(oyuncuId)) return;

  // Sadece geçerli puanları kabul et: 1-5 arası ve başkasının cevabına
  const temiz = {};
  for (const no in puanlar) {
    const cumle = durum.cumleler[no];
    const yildiz = Number(puanlar[no]);
    if (cumle && cumle.yazanId !== oyuncuId && yildiz >= 1 && yildiz <= 5) {
      temiz[no] = Math.round(yildiz);
    }
  }
  durum.puanlar[oyuncuId] = temiz;
  durum.puanlayanlar.push(oyuncuId);
  herkesPuanladiMi();
  herkeseGonder();
}

function herkesPuanladiMi() {
  const hepsi = durum.oyuncular.every(o => durum.puanlayanlar.includes(o.id));
  if (hepsi) durum.asama = "sonuc";
}

function sonuclariHemenGoster() {
  durum.asama = "sonuc";
  herkeseGonder();
}


// =====================================================
// 5) MİSAFİR (KATILAN OYUNCU) TARAFI
// =====================================================
function odayaKatil() {
  benimAdim = cevabiTemizle($("adGirdisi").value);
  const kod = $("kodGirdisi").value.trim().toUpperCase();
  if (!benimAdim) return girisMesaji("Önce adını yaz.", true);
  if (kod.length !== 4) return girisMesaji("Oda kodu 4 harfli olmalı.", true);

  girisMesaji("Odaya bağlanılıyor…");
  peer = new Peer();

  peer.on("open", id => {
    benimId = id;
    odaBaglantisi = peer.connect(ODA_ONEKI + kod, { reliable: true });

    odaBaglantisi.on("open", () => {
      odaBaglantisi.send({ tip: "katil", ad: benimAdim });
    });
    odaBaglantisi.on("data", mesaj => {
      if (mesaj.tip === "durum") {
        durum = mesaj.durum;
        ekraniCiz();
      }
    });
    odaBaglantisi.on("close", () => {
      if (durum) odadanCikildi("Oda sahibi oyundan ayrıldı.");
    });
  });

  peer.on("error", hata => {
    if (hata.type === "peer-unavailable") {
      girisMesaji("Bu kodla bir oda bulunamadı. Kodu kontrol et.", true);
    } else {
      girisMesaji("Bağlantı hatası: " + hata.type, true);
    }
    if (peer) peer.destroy();
    peer = null;
  });
}

function odadanCikildi(mesaj) {
  if (peer) peer.destroy();
  peer = null;
  durum = null;
  ekraniCiz();
  girisMesaji(mesaj, true);
}

// Oyuncunun yaptığı işi oda sahibine iletir (oda sahibiysem doğrudan işlerim)
function odaSahibineGonder(mesaj) {
  if (odaSahibiMiyim) {
    if (mesaj.tip === "cevap") cevapGeldi(benimId, mesaj.metin);
    if (mesaj.tip === "puanlar") puanlarGeldi(benimId, mesaj.puanlar);
  } else if (odaBaglantisi && odaBaglantisi.open) {
    odaBaglantisi.send(mesaj);
  }
}


// =====================================================
// 6) EKRANLARI ÇİZME
// =====================================================
function ekraniGoster(ekranId) {
  for (const id of ["girisEkrani", "lobiEkrani", "oyunEkrani", "puanEkrani", "sonucEkrani"]) {
    $(id).hidden = id !== ekranId;
  }
}

// Durum her değiştiğinde çağrılır ve doğru ekranı çizer
function ekraniCiz() {
  if (!durum) return ekraniGoster("girisEkrani");

  if (durum.asama === "lobi") lobiyiCiz();
  else if (durum.asama === "oyun") oyunuCiz();
  else if (durum.asama === "puanlama") puanlamayiCiz();
  else if (durum.asama === "sonuc") sonucuCiz();
}

// Oyuncu listesini (taç, "sen", "yazıyor" işaretleriyle) çizer
function oyunculariCiz(listeId, siradakiId) {
  const liste = $(listeId);
  liste.innerHTML = "";
  for (const oyuncu of durum.oyuncular) {
    const li = document.createElement("li");
    li.textContent = oyuncu.ad;
    if (oyuncu.id === siradakiId) li.className = "sirada";

    const rozetler = [];
    if (oyuncu.id === durum.odaSahibiId) rozetler.push("oda sahibi");
    if (oyuncu.id === benimId) rozetler.push("sen");
    if (rozetler.length) {
      const rozet = document.createElement("span");
      rozet.className = "rozet";
      rozet.textContent = "(" + rozetler.join(", ") + ")";
      li.appendChild(rozet);
    }
    liste.appendChild(li);
  }
}

// ----- Lobi -----
function lobiyiCiz() {
  ekraniGoster("lobiEkrani");
  $("odaKodu").textContent = durum.kod;
  oyunculariCiz("lobiOyunculari");

  const yeterli = durum.oyuncular.length >= 2;
  $("baslatBtn").hidden = !odaSahibiMiyim;
  $("baslatBtn").disabled = !yeterli;

  if (odaSahibiMiyim) {
    $("lobiBilgi").textContent = yeterli
      ? durum.turSayisi + " cümlelik bir hikâye yazılacak. Hazır olunca başlat!"
      : "Başlamak için en az 2 oyuncu gerekiyor.";
  } else {
    $("lobiBilgi").textContent = "Oda sahibinin oyunu başlatması bekleniyor…";
  }
}

// ----- Oyun -----
function oyunuCiz() {
  ekraniGoster("oyunEkrani");
  const siradaki = durum.oyuncular[durum.siraIndex];
  const benimSiram = siradaki && siradaki.id === benimId;

  $("turBilgisi").textContent = "Cümle " + (durum.cumleler.length + 1) + " / " + durum.turSayisi;
  $("siraBilgisi").textContent = benimSiram ? "Sıra sende!" : "Sıra: " + (siradaki ? siradaki.ad : "-");
  oyunculariCiz("oyunOyunculari", siradaki && siradaki.id);

  // Yazılmış cümleler (sadece sayı değiştiyse yeniden çiz)
  const gecmis = $("gecmisCumleler");
  if (durum.cumleler.length !== cizilenCumleSayisi) {
    const yeniEklendi = durum.cumleler.length > cizilenCumleSayisi;
    gecmis.innerHTML = "";
    durum.cumleler.forEach((cumle, i) => {
      const eleman = cumleElemani(cumle);
      if (yeniEklendi && i === durum.cumleler.length - 1) eleman.className = "yeni";
      gecmis.appendChild(eleman);
    });
    cizilenCumleSayisi = durum.cumleler.length;
  }

  // Şu anki boşluklu cümle. Biri odaya girip çıktığında yazdığın kaybolmasın diye
  // sadece cümle ya da sıra değiştiyse yeniden çiziyoruz.
  const anahtar = durum.oyunNo + "-" + durum.cumleler.length + "-" + (siradaki && siradaki.id);
  if (anahtar === cizilenAktifAnahtar) return;
  cizilenAktifAnahtar = anahtar;

  const aktif = $("aktifCumle");
  aktif.innerHTML = "";
  aktif.classList.remove("yeni");
  void aktif.offsetWidth; // animasyonu baştan başlatmak için
  aktif.classList.add("yeni");

  if (benimSiram) {
    // Boşluğun yerine yazı kutusu koy
    const girdi = document.createElement("input");
    girdi.className = "bosluk-girdi";
    girdi.maxLength = 60;
    girdi.autocomplete = "off";
    girdi.addEventListener("input", () => {
      girdi.style.width = Math.max(10, girdi.value.length + 2) + "ch";
    });
    girdi.addEventListener("keydown", olay => {
      if (olay.key === "Enter" && cevabiTemizle(girdi.value)) {
        girdi.disabled = true;
        odaSahibineGonder({ tip: "cevap", metin: girdi.value });
      }
    });

    const ipucuYazisi = document.createElement("span");
    ipucuYazisi.className = "gonder-ipucu";
    ipucuYazisi.textContent = "Enter ↵";

    aktif.append(durum.aktif.once, girdi, durum.aktif.sonra, ipucuYazisi);
    $("ipucu").textContent = "✎ " + ipuclari[durum.aktif.tur];
    girdi.focus();
  } else {
    // Başkasının sırası: boşluk çizgisi + "yazıyor..."
    const bosluk = document.createElement("span");
    bosluk.className = "bosluk yaziyor";
    aktif.append(durum.aktif.once, bosluk, durum.aktif.sonra);
    $("ipucu").textContent = (siradaki ? siradaki.ad : "Biri") + " yazıyor…";
  }
}

// ----- Puanlama -----
function puanlamayiCiz() {
  ekraniGoster("puanEkrani");
  cizilenCumleSayisi = -1; // sonraki oyunda hikâye baştan çizilsin
  cizilenAktifAnahtar = "";

  // Yeni bir oyunsa eski puanlarımı sıfırla
  if (puanlananOyun !== durum.oyunNo) {
    benimPuanlarim = {};
    puanlananOyun = durum.oyunNo;
  }

  const gonderdim = durum.puanlayanlar.includes(benimId);
  const liste = $("puanListesi");
  liste.innerHTML = "";
  let puanlanacakSayisi = 0;

  durum.cumleler.forEach((cumle, no) => {
    const li = document.createElement("li");

    const metin = document.createElement("div");
    metin.className = "cumle";
    metin.appendChild(cumleElemani(cumle));

    const alt = document.createElement("div");
    alt.className = "yazan";
    alt.textContent = "✎ " + cumle.yazanAd + " yazdı";

    if (cumle.yazanId === benimId) {
      alt.textContent += " (senin cevabın)";
    } else {
      puanlanacakSayisi++;
      alt.appendChild(yildizlariOlustur(no, gonderdim));
    }

    li.append(metin, alt);
    liste.appendChild(li);
  });

  // Gönder butonu: herkesi puanlamadan aktif olmaz
  const verilenSayisi = Object.keys(benimPuanlarim).length;
  $("puanGonderBtn").hidden = gonderdim;
  $("puanGonderBtn").disabled = verilenSayisi < puanlanacakSayisi;

  const bekleyen = durum.oyuncular.filter(o => !durum.puanlayanlar.includes(o.id)).map(o => o.ad);
  if (gonderdim) {
    $("puanBilgi").textContent = "Puanların gönderildi. Bekleniyor: " + bekleyen.join(", ");
  } else {
    $("puanBilgi").textContent = verilenSayisi + " / " + puanlanacakSayisi + " cevap puanlandı.";
  }

  $("sonucGosterBtn").hidden = !odaSahibiMiyim || durum.puanlayanlar.length === 0;
}

// 5 yıldızlık puanlama düğmelerini oluşturur
function yildizlariOlustur(cumleNo, kilitli) {
  const kutu = document.createElement("span");
  kutu.className = "yildizlar" + (kilitli ? " kilitli" : "");

  for (let yildiz = 1; yildiz <= 5; yildiz++) {
    const buton = document.createElement("button");
    buton.className = "yildiz";
    buton.textContent = "★";
    buton.title = yildiz + " yıldız";
    if (yildiz <= (benimPuanlarim[cumleNo] || 0)) buton.classList.add("dolu");
    if (!kilitli) {
      buton.addEventListener("click", () => {
        benimPuanlarim[cumleNo] = yildiz;
        puanlamayiCiz();
      });
    }
    kutu.appendChild(buton);
  }
  return kutu;
}

// ----- Sonuç -----
// Her cümlenin ortalama puanını hesaplar
function cumleOrtalamasi(no) {
  const verilenler = Object.values(durum.puanlar)
    .map(puanlar => puanlar[no])
    .filter(Boolean);
  if (verilenler.length === 0) return null;
  return verilenler.reduce((a, b) => a + b, 0) / verilenler.length;
}

function sonucuCiz() {
  ekraniGoster("sonucEkrani");

  // Hikâyenin tamamı, düz bir paragraf olarak
  const tam = $("tamHikaye");
  tam.innerHTML = "";
  durum.cumleler.forEach(cumle => tam.appendChild(cumleElemani(cumle)));

  // Kim ne yazdı + her cevabın ortalama puanı
  const liste = $("sonucListesi");
  liste.innerHTML = "";
  const oyuncuPuanlari = {}; // ad -> { toplam, adet, cevapSayisi }

  durum.cumleler.forEach((cumle, no) => {
    const ortalama = cumleOrtalamasi(no);

    const li = document.createElement("li");
    const metin = document.createElement("div");
    metin.className = "cumle";
    metin.appendChild(cumleElemani(cumle));

    const alt = document.createElement("div");
    alt.className = "yazan";
    alt.textContent = "✎ " + cumle.yazanAd;
    const ozet = document.createElement("span");
    ozet.className = "puan-ozeti";
    ozet.textContent = ortalama === null ? "· puan yok" : "· ★ " + ortalama.toFixed(1);
    alt.appendChild(ozet);

    li.append(metin, alt);
    liste.appendChild(li);

    // Oyuncunun toplamına ekle
    const kayit = oyuncuPuanlari[cumle.yazanAd] || { toplam: 0, adet: 0, cevapSayisi: 0 };
    kayit.cevapSayisi++;
    if (ortalama !== null) {
      kayit.toplam += ortalama;
      kayit.adet++;
    }
    oyuncuPuanlari[cumle.yazanAd] = kayit;
  });

  // Puan tablosu: oyuncuların cevaplarının ortalamasına göre sıralı
  const siralama = Object.entries(oyuncuPuanlari)
    .map(([ad, k]) => ({ ad: ad, ortalama: k.adet ? k.toplam / k.adet : 0, cevapSayisi: k.cevapSayisi }))
    .sort((a, b) => b.ortalama - a.ortalama);

  const tablo = $("puanTablosu");
  tablo.innerHTML = "";
  siralama.forEach((oyuncu, i) => {
    const li = document.createElement("li");
    li.textContent = (i === 0 ? "🏆 " : "") + oyuncu.ad + " — ★ " + oyuncu.ortalama.toFixed(1) +
      " (" + oyuncu.cevapSayisi + " cevap)";
    tablo.appendChild(li);
  });

  $("yeniOyunBtn").hidden = !odaSahibiMiyim;
  $("sonucBilgi").textContent = odaSahibiMiyim ? "" : "Oda sahibi yeni bir hikâye başlatabilir.";
  cizilenCumleSayisi = -1;
  cizilenAktifAnahtar = "";
}


// =====================================================
// 7) BUTONLAR: SESLİ OKUMA, KOPYALAMA
// =====================================================
function tamHikayeMetni() {
  return durum.cumleler.map(cumleMetni).join(" ");
}

function sesliOku() {
  if (speechSynthesis.speaking) {
    speechSynthesis.cancel(); // ikinci basış durdurur
    return;
  }
  const konusma = new SpeechSynthesisUtterance(tamHikayeMetni());
  konusma.lang = "tr-TR";
  const turkceSes = speechSynthesis.getVoices().find(ses => ses.lang.startsWith("tr"));
  if (turkceSes) konusma.voice = turkceSes;
  speechSynthesis.speak(konusma);
}

async function panoyaKopyala(metin, basariMesaji) {
  try {
    await navigator.clipboard.writeText(metin);
  } catch {
    // Eski tarayıcılar için yedek yöntem
    const alan = document.createElement("textarea");
    alan.value = metin;
    document.body.appendChild(alan);
    alan.select();
    document.execCommand("copy");
    alan.remove();
  }
  bildirim(basariMesaji);
}

function hikayeyiKopyala() {
  const yazanlar = durum.cumleler.map((c, i) => (i + 1) + ". " + c.cevap + " — " + c.yazanAd).join("\n");
  panoyaKopyala(tamHikayeMetni() + "\n\nKim ne yazdı:\n" + yazanlar, "Hikâye kopyalandı");
}

function baglantiyiKopyala() {
  const adres = location.href.split("?")[0] + "?oda=" + durum.kod;
  panoyaKopyala(adres, "Bağlantı kopyalandı");
}


// =====================================================
// 8) BAŞLANGIÇ: butonları bağla
// =====================================================
$("odaKurBtn").addEventListener("click", odaKur);
$("katilBtn").addEventListener("click", odayaKatil);
$("kodGirdisi").addEventListener("keydown", olay => { if (olay.key === "Enter") odayaKatil(); });
$("linkKopyalaBtn").addEventListener("click", baglantiyiKopyala);
$("baslatBtn").addEventListener("click", oyunuBaslat);
$("puanGonderBtn").addEventListener("click", () => {
  odaSahibineGonder({ tip: "puanlar", puanlar: benimPuanlarim });
});
$("sonucGosterBtn").addEventListener("click", sonuclariHemenGoster);
$("okuBtn").addEventListener("click", sesliOku);
$("kopyalaBtn").addEventListener("click", hikayeyiKopyala);
$("yeniOyunBtn").addEventListener("click", oyunuBaslat);

// Bağlantıyla gelindiyse (ör. sayfa.html?oda=ABCD) kodu otomatik doldur
const adrestekiKod = new URLSearchParams(location.search).get("oda");
if (adrestekiKod) {
  $("kodGirdisi").value = adrestekiKod.toUpperCase();
  girisMesaji("Oda kodu dolduruldu. Adını yazıp Katıl'a bas.");
}

// Sayfa kapanırken bağlantıyı düzgünce kapat
window.addEventListener("beforeunload", () => { if (peer) peer.destroy(); });

ekraniCiz();
