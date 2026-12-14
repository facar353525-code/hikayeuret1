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
// 1) CÜMLE ŞABLONLARI (SENARYOLAR)
// =====================================================
//  ___      : sırası gelen oyuncunun dolduracağı boşluk
//  {kisi}   : daha önce yazılmış bir cevap buraya otomatik gelir
//  kaydet   : bu boşluğa yazılan cevabın türü. Sonraki cümleler bu türü kullanır.
//
//  Örnek: "Bugün kafeye gittim ve köşedeki masada ___ oturuyordu."
//         Oyuncu "Furkan" yazarsa Furkan bir "kisi" olarak kaydedilir ve
//         sonraki cümle "Furkan köşede sessizce ___ yapıyordu." olabilir.
//
//  Türkçede ekler kelimeye göre değiştiği için cevaplar cümleye hep
//  ek almadan yerleşecek şekilde yazıldı ("Paris denen yere", "Furkan ile").

// ----- Hikâyenin ilk cümlesi bunlardan biri olur -----
const baslangicCumleleri = [
  { metin: "Bugün kafeye gittim ve köşedeki masada ___ oturuyordu.", kaydet: "kisi" },
  { metin: "Pazar sabahı kapı çaldı. Açtım ve karşımda ___ duruyordu.", kaydet: "kisi" },
  { metin: "Okulda bugün çok tuhaf bir şey oldu: sınıfa ___ girdi.", kaydet: "kisi" },
  { metin: "Otobüste yanıma ___ oturdu ve bana göz kırptı.", kaydet: "kisi" },
  { metin: "Gece yarısı telefonum çaldı. Ekranda tek bir isim yazıyordu: ___.", kaydet: "kisi" },
  { metin: "Uzay istasyonunda sıradan bir gündü, ta ki kapıdan ___ girene kadar.", kaydet: "kisi" },
  { metin: "Ormanda kamp yaparken çadırın dışından sesler geldi. Dışarıda ___ bekliyordu.", kaydet: "kisi" },
  { metin: "Sınav sabahı okula giderken yolda ___ ile karşılaştım.", kaydet: "kisi" },
  { metin: "Doğum günü partime herkes geldi ama en son gelen ___ oldu.", kaydet: "kisi" },
  { metin: "Sabah uyandığımda yastığımın altında ___ vardı.", kaydet: "nesne" },
  { metin: "Parkta yürürken bankın üstünde ___ buldum.", kaydet: "nesne" },
  { metin: "Dedemin tavan arasında, eski bir sandığın içinde ___ buldum.", kaydet: "nesne" },
  { metin: "Marketten çıkarken poşetimden garip sesler geliyordu. İçinde ___ vardı.", kaydet: "nesne" },
  { metin: "Kütüphanede bir kitabı açtığımda arasından ___ düştü.", kaydet: "nesne" },
  { metin: "Bu yaz tatil için gideceğimiz yer belliydi: ___.", kaydet: "yer" },
  { metin: "Bugün mutfakta ___ pişirmeye karar verdim.", kaydet: "yiyecek" },
  { metin: "Okula gitmek için kapıdan çıktığımda otobüs yerine ___ bekliyordu.", kaydet: "arac" }
];

// ----- Ortadaki cümleler: önceki cevaplarla devam eder -----
const ortaCumleler = [
  // --- Bir KİŞİ ile devam edenler ---
  { metin: "{kisi} köşede sessizce ___ yapıyordu.", kaydet: "aktivite" },
  { metin: "{kisi} bana dönüp \"___\" dedi.", kaydet: "soz" },
  { metin: "{kisi} cebinden yavaşça ___ çıkardı.", kaydet: "nesne" },
  { metin: "{kisi} ile hemen yola çıktık. Gideceğimiz yer: ___.", kaydet: "yer" },
  { metin: "Meğer {kisi} aslında gizli bir ___ çıktı.", kaydet: "meslek" },
  { metin: "{kisi} kulağıma eğilip ___ hakkında bir sır verdi.", kaydet: "nesne" },
  { metin: "{kisi} aniden ayağa kalktı ve herkese ___ dağıtmaya başladı.", kaydet: "yiyecek" },
  { metin: "{kisi} derin bir nefes aldı ve \"___\" diye bağırdı.", kaydet: "soz" },
  { metin: "{kisi} bizi ___ adlı gizli bir yere götürdü.", kaydet: "yer" },
  { metin: "{kisi} bütün gün ___ yapmaktan çok yorulmuştu.", kaydet: "aktivite" },
  { metin: "{kisi} çantasını açtı ve içinden ___ çıktı.", kaydet: "nesne" },
  { metin: "{kisi} bir anda ___ gibi dans etmeye başladı.", kaydet: "kisi" },
  { metin: "{kisi} yıllardır ___ olmanın hayalini kuruyordu.", kaydet: "meslek" },
  { metin: "{kisi} kapıdan çıkarken arkasında ___ bıraktı.", kaydet: "nesne" },
  { metin: "{kisi} bizi almaya ___ ile geldi.", kaydet: "arac" },
  { metin: "{kisi} hiç beklemediğimiz bir şey söyledi: \"___\".", kaydet: "soz" },
  { metin: "{kisi} korkudan titriyordu, çünkü arkamızda ___ duruyordu.", kaydet: "kisi" },
  { metin: "{kisi} gözlerini kapattı ve bir dilek tuttu: \"___\".", kaydet: "soz" },
  { metin: "{kisi} yere çömeldi ve toprağın altından ___ çıkardı.", kaydet: "nesne" },

  // --- Bir ETKİNLİK ile devam edenler ---
  { metin: "Ama {aktivite} yaparken bir anda ___ ortaya çıktı.", kaydet: "kisi" },
  { metin: "{aktivite} bitince hep birlikte ___ yemeye gittik.", kaydet: "yiyecek" },
  { metin: "{aktivite} yapmak için önce ___ lazımdı.", kaydet: "nesne" },
  { metin: "{aktivite} yapmanın en güzel yeri belliydi: ___.", kaydet: "yer" },
  { metin: "Biz {aktivite} yaparken dışarıdan \"___\" diye bir ses geldi.", kaydet: "soz" },
  { metin: "{aktivite} yarışmasının birincisi ___ oldu.", kaydet: "kisi" },
  { metin: "{aktivite} yaparken gözümüze ___ takıldı.", kaydet: "nesne" },

  // --- Bir EŞYA ile devam edenler ---
  { metin: "{nesne} birden titremeye başladı ve içinden ___ çıktı.", kaydet: "kisi" },
  { metin: "{nesne} üzerinde küçük harflerle \"___\" yazıyordu.", kaydet: "soz" },
  { metin: "{nesne} sihirliydi; ona dokunan herkes bir anda ___ oluyordu.", kaydet: "meslek" },
  { metin: "{nesne} sayesinde sonunda ___ yolunu bulabildik.", kaydet: "yer" },
  { metin: "{nesne} yere düşüp kırıldı ve etrafa ___ kokusu yayıldı.", kaydet: "yiyecek" },
  { metin: "{nesne} yüzünden ___ ile kavga ettik.", kaydet: "kisi" },
  { metin: "{nesne} aslında bir hazine haritasıydı ve bizi ___ denen yere götürüyordu.", kaydet: "yer" },
  { metin: "{nesne} kaybolmuştu! Onu en son gören kişi ___ idi.", kaydet: "kisi" },
  { metin: "{nesne} ile yapılabilecek en tuhaf şey ___ yapmaktı.", kaydet: "aktivite" },

  // --- Bir SÖZ ile devam edenler ---
  { metin: "\"{soz}\" sözünü duyan herkes donup kaldı. Kalabalığın arasından ___ öne çıktı.", kaydet: "kisi" },
  { metin: "\"{soz}\" ne demekti? Bunu ancak ___ bilebilirdi.", kaydet: "kisi" },
  { metin: "\"{soz}\" diye bağıran sesin sahibi ___ çıktı.", kaydet: "kisi" },
  { metin: "\"{soz}\" cümlesi bir şifreydi ve şifre çözülünce ortaya ___ çıktı.", kaydet: "nesne" },
  { metin: "\"{soz}\" sözünden sonra herkes ___ yapmaya başladı.", kaydet: "aktivite" },
  { metin: "\"{soz}\" yazan tabelayı takip ettik ve ___ denen yere ulaştık.", kaydet: "yer" },

  // --- Bir YER ile devam edenler ---
  { metin: "Sonunda {yer} denen yere vardık. Orada bizi ___ bekliyordu.", kaydet: "kisi" },
  { metin: "{yer} yolunda arabamız bozuldu ve yolun kenarında ___ bulduk.", kaydet: "nesne" },
  { metin: "{yer} denen yerde herkes sadece ___ yiyordu.", kaydet: "yiyecek" },
  { metin: "{yer} denen yerin kapısında bir bekçi vardı: ___.", kaydet: "kisi" },
  { metin: "{yer} denen yerde kocaman bir tabela vardı: \"___\".", kaydet: "soz" },
  { metin: "{yer} denen yerde herkes gün boyu ___ yapıyordu.", kaydet: "aktivite" },
  { metin: "{yer} denen yere ___ ile gitmeye karar verdik.", kaydet: "arac" },

  // --- Bir YİYECEK ile devam edenler ---
  { metin: "{yiyecek} o kadar lezzetliydi ki ___ bile kıskandı.", kaydet: "kisi" },
  { metin: "Tam {yiyecek} yiyecekken masaya ___ düştü.", kaydet: "nesne" },
  { metin: "{yiyecek} kokusunu alan ___ hemen yanımıza geldi.", kaydet: "kisi" },
  { metin: "{yiyecek} yiyen herkes bir anda \"___\" diye şarkı söylemeye başladı.", kaydet: "soz" },
  { metin: "{yiyecek} tarifinin gizli malzemesi şuydu: ___.", kaydet: "nesne" },
  { metin: "{yiyecek} yedikten sonra hepimiz ___ yapacak kadar enerjik hissettik.", kaydet: "aktivite" },

  // --- Bir MESLEK ile devam edenler ---
  { metin: "Bir {meslek} olarak ilk işi bize ___ göstermek oldu.", kaydet: "nesne" },
  { metin: "{meslek} olmanın tek bir kuralı vardı: \"___\".", kaydet: "soz" },
  { metin: "{meslek} kıyafetini giyince bir anda ___ gibi görünmeye başladı.", kaydet: "kisi" },
  { metin: "Bir {meslek} için en önemli şey belliydi: ___.", kaydet: "nesne" },
  { metin: "Bir {meslek} olarak ilk görevimiz ___ denen yere gitmekti.", kaydet: "yer" },

  // --- Bir ARAÇ ile devam edenler ---
  { metin: "{arac} birden havalandı ve bizi ___ denen yere uçurdu.", kaydet: "yer" },
  { metin: "{arac} yolda bozulunca ___ yardımımıza koştu.", kaydet: "kisi" },
  { metin: "{arac} öyle hızlıydı ki ___ bile arkamızda kaldı.", kaydet: "kisi" },
  { metin: "{arac} ile giderken yolda ___ yapan birini gördük.", kaydet: "aktivite" },
  { metin: "{arac} durunca kapısında bir not bulduk: \"___\".", kaydet: "soz" },
  { metin: "{arac} içinde unutulmuş bir kutu vardı. Kutudan ___ çıktı.", kaydet: "nesne" }
];

// ----- Hikâyenin son cümlesi bunlardan biri olur -----
const sonCumleler = [
  { metin: "En sonunda {kisi} gülümsedi ve ___.", kaydet: "son" },
  { metin: "{kisi} son kez bize el salladı ve ___.", kaydet: "son" },
  { metin: "Ve {nesne} hâlâ bende duruyor, çünkü ___.", kaydet: "son" },
  { metin: "{yer} denen yerden döndüğümüzde ___.", kaydet: "son" },
  { metin: "Ve bu yüzden {aktivite} yapmayı bir daha asla denemedik, çünkü ___.", kaydet: "son" },
  { metin: "{yiyecek} yüzünden başlayan bu macera şöyle bitti: ___.", kaydet: "son" },
  { metin: "{meslek} olarak son sözü şu oldu: \"___\".", kaydet: "son" },
  { metin: "{arac} ile eve dönerken hepimiz aynı şeyi düşünüyorduk: \"___\".", kaydet: "son" },
  { metin: "O günden sonra hiçbir şey eskisi gibi olmadı, çünkü ___.", kaydet: "son" },
  { metin: "Hikâyenin sonunda hepimiz ___.", kaydet: "son" },
  { metin: "Ertesi sabah her şeyin bir rüya olduğunu sandım, ama ___.", kaydet: "son" },
  { metin: "Bu hikâyeden çıkarılacak ders şu: \"___\".", kaydet: "son" }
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
  arac: "Bir araç yaz (ör. bir bisiklet, uçan bir halı, eski bir kamyon)",
  son: "Son cümle! Hikâyeyi güzel bir şekilde bitir"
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

// Tepki butonları. Ağ üzerinden sadece kısa kod (ör. "hadi") gönderilir,
// böylece kimse butonlarda olmayan bir yazı gönderemez.
const TEPKILER = {
  destan: { yazi: "Destan mı yazıyorsun?", emoji: false },
  hadi:   { yazi: "Hadi la!",              emoji: false },
  bozan:  { yazi: "Hikâyeyi bozan kişi!",  emoji: false },
 hoca:   { yazi: "Mehmet Hocam Kral Adam <3", emoji: false },
  yalaka: { yazi: "Yalakalık yapma lan!", emoji: false },
  yavas:  { yazi: "Okuldaki Bilgisayarlar Daha Yavaş! Biraz Hızlı Ol!", emoji: false },
  gul:    { yazi: "😂", emoji: true },

  sinir:  { yazi: "😡", emoji: true },
  agla:   { yazi: "😭", emoji: true }

};
const TEPKI_BEKLEME = 1200;  // bir oyuncu bu kadar milisaniyede en fazla 1 tepki gönderebilir
let sonTepkiZamanlari = {};  // (sadece oda sahibi) oyuncuId -> son tepki zamanı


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

// Ekran değişkenlerini sıfırlar (yeni oyunda ya da partiden çıkınca)
function ekranHafizasiniSifirla() {
  cizilenCumleSayisi = -1;
  cizilenAktifAnahtar = "";
}


// =====================================================
// 4) ODA SAHİBİ (HOST) TARAFI
// =====================================================
function odaKur() {
  benimAdim = cevabiTemizle($("adGirdisi").value).slice(0, 16);
  if (!benimAdim) return girisMesaji("Önce takma adını yaz.", true);

  girisMesaji("Oda kuruluyor…");
  const kod = kodUret();
  peer = new Peer(ODA_ONEKI + kod);

  peer.on("open", id => {
    benimId = id;
    odaSahibiMiyim = true;
    durum = {
      kod: kod,
      odaSahibiId: id,
      asama: "lobi",          // lobi -> oyun -> puanlama -> sonuc -> (tekrar lobi)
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
      puanlayanlar: [],       // puanlarını gönderenler
      oyunSonucu: [],         // bu hikâyenin puan tablosu
      parti: {},              // oyuncuId -> { ad, puan, galibiyet, oyun } (tüm oyunların toplamı)
      devamEdenler: []        // "Partiden devam et"e basanlar
    };
    peer.on("connection", misafirGeldi);
    ekraniCiz();
  });

  peer.on("error", hata => {
    if (hata.type === "unavailable-id") {
      // Aynı kod başkasında varsa yenisini dene
      peer.destroy();
      odaKur();
    } else if (!durum) {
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
  if (!durum) return;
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
  } else if (mesaj.tip === "devam") {
    devamEtmekIstiyor(oyuncuId);
  } else if (mesaj.tip === "tepki") {
    tepkiGeldi(oyuncuId, mesaj.kod);
  }
}

function oyuncuAyrildi(oyuncuId) {
  delete misafirler[oyuncuId];
  if (!durum || !odaSahibiMiyim) return;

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
  durum.oyunSonucu = [];
  durum.devamEdenler = [];
  // Her oyunda farklı biri başlasın
  durum.siraIndex = (durum.oyunNo - 1) % durum.oyuncular.length;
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
  if (hepsi) oyunuSonlandir();
}

function sonuclariHemenGoster() {
  oyunuSonlandir();
  herkeseGonder();
}

// Puanları toplar, bu oyunun tablosunu ve partinin genel tablosunu hesaplar
function oyunuSonlandir() {
  if (durum.asama !== "puanlama") return; // iki kez hesaplanmasın
  durum.asama = "sonuc";

  // 1) Her cümlenin aldığı yıldızlar ve her oyuncunun toplamı
  const oyuncuSonuclari = {};
  durum.cumleler.forEach((cumle, no) => {
    const yildizlar = Object.values(durum.puanlar)
      .map(puanlar => puanlar[no])
      .filter(Boolean);
    const toplam = yildizlar.reduce((a, b) => a + b, 0);
    cumle.toplamYildiz = toplam;
    cumle.ortalama = yildizlar.length ? toplam / yildizlar.length : null;

    if (!oyuncuSonuclari[cumle.yazanId]) {
      oyuncuSonuclari[cumle.yazanId] = { id: cumle.yazanId, ad: cumle.yazanAd, puan: 0, oySayisi: 0, cevapSayisi: 0 };
    }
    const kayit = oyuncuSonuclari[cumle.yazanId];
    kayit.puan += toplam;
    kayit.oySayisi += yildizlar.length;
    kayit.cevapSayisi++;
  });

  // 2) Bu hikâyenin puan tablosu: en çok yıldız alan en üstte
  durum.oyunSonucu = Object.values(oyuncuSonuclari).sort((a, b) => b.puan - a.puan);

  // 3) Partinin genel tablosuna ekle
  const enYuksek = durum.oyunSonucu.length ? durum.oyunSonucu[0].puan : 0;
  for (const kayit of durum.oyunSonucu) {
    if (!durum.parti[kayit.id]) {
      durum.parti[kayit.id] = { ad: kayit.ad, puan: 0, galibiyet: 0, oyun: 0 };
    }
    const parti = durum.parti[kayit.id];
    parti.ad = kayit.ad;
    parti.puan += kayit.puan;
    parti.oyun++;
    // Bu hikâyede en çok puanı alan(lar) bir galibiyet kazanır
    if (enYuksek > 0 && kayit.puan === enYuksek) parti.galibiyet++;
  }
  durum.devamEdenler = [];
}

// Misafir "Partiden devam et"e bastığında
function devamEtmekIstiyor(oyuncuId) {
  if (durum.asama !== "sonuc") return;
  if (!durum.devamEdenler.includes(oyuncuId)) durum.devamEdenler.push(oyuncuId);
  herkeseGonder();
}

// Oda sahibi "Partiden devam et"e bastığında herkes bekleme odasına döner
function partiyiDevamEttir() {
  durum.asama = "lobi";
  durum.devamEdenler = [];
  herkeseGonder();
}

// Oda sahibi lobide hikâye uzunluğunu değiştirince
function turSayisiniDegistir() {
  durum.turSayisi = Number($("lobiTurSecimi").value);
  herkeseGonder();
}


// =====================================================
// 5) MİSAFİR (KATILAN OYUNCU) TARAFI
// =====================================================
function odayaKatil() {
  benimAdim = cevabiTemizle($("adGirdisi").value).slice(0, 16);
  const kod = $("kodGirdisi").value.trim().toUpperCase();
  if (!benimAdim) return girisMesaji("Önce takma adını yaz.", true);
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
      } else if (mesaj.tip === "tepki") {
        tepkiGoster(mesaj);
      }
    });
    odaBaglantisi.on("close", () => {
      if (durum) partidenAyril("Oda sahibi partiden ayrıldı, oda kapandı.", true);
    });
  });

  peer.on("error", hata => {
    if (hata.type === "peer-unavailable") {
      girisMesaji("Bu kodla bir oda bulunamadı. Kodu kontrol et.", true);
    } else {
      girisMesaji("Bağlantı hatası: " + hata.type, true);
    }
    if (!durum && peer) {
      peer.destroy();
      peer = null;
    }
  });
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
// 6) PARTİDEN DEVAM ET / PARTİDEN ÇIK
// =====================================================
function devamButonu() {
  if (odaSahibiMiyim) {
    partiyiDevamEttir();
  } else {
    odaSahibineGonder({ tip: "devam" });
  }
}

function cikButonu() {
  if (odaSahibiMiyim && durum.oyuncular.length > 1) {
    const eminMi = confirm("Oda sahibi sensin. Çıkarsan parti herkes için kapanır. Emin misin?");
    if (!eminMi) return;
  }
  partidenAyril("Partiden çıktın.", false);
}

// Bağlantıyı kapatır ve giriş ekranına döner
function partidenAyril(mesaj, hataMi) {
  durum = null; // önce durumu sil ki kapanma olayları tekrar çalışmasın
  const eskiPeer = peer;
  peer = null;
  odaBaglantisi = null;
  misafirler = {};
  odaSahibiMiyim = false;
  benimPuanlarim = {};
  puanlananOyun = null;
  speechSynthesis.cancel();
  if (eskiPeer) eskiPeer.destroy();

  ekranHafizasiniSifirla();
  ekraniCiz();
  girisMesaji(mesaj, hataMi);
}


// =====================================================
// 7) EKRANLARI ÇİZME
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

// Oyuncu listesini ("oda sahibi", "sen" işaretleriyle) çizer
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

// Başlıkları ve satırları verilen bir tablo çizer.
// satirlar: [{ id, hucreler: [...] }]  -> ilk satır lider olarak işaretlenir
function tabloCiz(tabloId, basliklar, satirlar) {
  const tablo = $(tabloId);
  tablo.innerHTML = "";

  const baslikSatiri = tablo.insertRow();
  basliklar.forEach((baslik, i) => {
    const th = document.createElement("th");
    th.textContent = baslik;
    if (i >= 2) th.className = "sayi";
    baslikSatiri.appendChild(th);
  });

  satirlar.forEach((satir, sira) => {
    const tr = tablo.insertRow();
    if (sira === 0) tr.classList.add("lider");
    if (satir.id === benimId) tr.classList.add("ben");
    satir.hucreler.forEach((deger, i) => {
      const td = tr.insertCell();
      td.textContent = deger;
      if (i >= 2) td.className = "sayi";
    });
  });
}

// Partinin tüm oyunlardaki toplam puanlarını tablo olarak çizer
function partiTablosunuCiz(tabloId) {
  const siralama = Object.entries(durum.parti)
    .map(([id, k]) => ({ id: id, ...k }))
    .sort((a, b) => b.puan - a.puan || b.galibiyet - a.galibiyet);

  tabloCiz(tabloId, ["#", "Oyuncu", "Toplam puan", "Kazandığı", "Oyun"],
    siralama.map((k, i) => ({
      id: k.id,
      hucreler: [(i === 0 ? "🏆 " : "") + (i + 1), k.ad, "★ " + k.puan, k.galibiyet, k.oyun]
    }))
  );
}

// ----- Lobi -----
function lobiyiCiz() {
  ekraniGoster("lobiEkrani");
  ekranHafizasiniSifirla();
  $("odaKodu").textContent = durum.kod;
  oyunculariCiz("lobiOyunculari");

  // Hikâye uzunluğunu sadece oda sahibi değiştirebilir
  $("lobiAyar").hidden = !odaSahibiMiyim;
  $("lobiTurSecimi").value = String(durum.turSayisi);

  // Daha önce oyun oynandıysa parti tablosunu göster
  const oynandi = Object.keys(durum.parti).length > 0;
  $("lobiParti").hidden = !oynandi;
  if (oynandi) partiTablosunuCiz("lobiPartiTablosu");

  const yeterli = durum.oyuncular.length >= 2;
  $("baslatBtn").hidden = !odaSahibiMiyim;
  $("baslatBtn").disabled = !yeterli;
  $("baslatBtn").textContent = durum.oyunNo > 0 ? "Yeni Hikâyeyi Başlat" : "Oyunu Başlat";

  if (odaSahibiMiyim) {
    $("lobiBilgi").textContent = yeterli
      ? durum.turSayisi + " cümlelik bir hikâye yazılacak. Hazır olunca başlat!"
      : "Başlamak için en az 2 oyuncu gerekiyor.";
  } else {
    $("lobiBilgi").textContent = durum.turSayisi + " cümlelik bir hikâye yazılacak. Oda sahibinin başlatması bekleniyor…";
  }
}

// ----- Oyun -----
function oyunuCiz() {
  ekraniGoster("oyunEkrani");
  const siradaki = durum.oyuncular[durum.siraIndex];
  const benimSiram = siradaki && siradaki.id === benimId;
  $("tepkiPaneli").hidden = benimSiram; // yazan kişi kendine tepki göndermez

  $("turBilgisi").textContent = "Cümle " + (durum.cumleler.length + 1) + " / " + durum.turSayisi;
  $("siraBilgisi").textContent = benimSiram ? "Sıra sende!" : "Sıra: " + (siradaki ? siradaki.ad : "-");
  oyunculariCiz("oyunOyunculari", siradaki && siradaki.id);

  // Yazılmış cümleler (sadece sayı değiştiyse yeniden çiz)
  const gecmis = $("gecmisCumleler");
  if (durum.cumleler.length !== cizilenCumleSayisi) {
    const yeniEklendi = durum.cumleler.length === cizilenCumleSayisi + 1;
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
  ekranHafizasiniSifirla();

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
function sonucuCiz() {
  ekraniGoster("sonucEkrani");
  ekranHafizasiniSifirla();

  // Hikâyenin tamamı, düz bir paragraf olarak
  const tam = $("tamHikaye");
  tam.innerHTML = "";
  durum.cumleler.forEach(cumle => tam.appendChild(cumleElemani(cumle)));

  // Kim ne yazdı + her cevabın aldığı puan
  const liste = $("sonucListesi");
  liste.innerHTML = "";
  durum.cumleler.forEach(cumle => {
    const li = document.createElement("li");
    const metin = document.createElement("div");
    metin.className = "cumle";
    metin.appendChild(cumleElemani(cumle));

    const alt = document.createElement("div");
    alt.className = "yazan";
    alt.textContent = "✎ " + cumle.yazanAd;
    const ozet = document.createElement("span");
    ozet.className = "puan-ozeti";
    ozet.textContent = cumle.ortalama == null
      ? "· puan yok"
      : "· ★ " + cumle.toplamYildiz + " puan (ort. " + cumle.ortalama.toFixed(1) + ")";
    alt.appendChild(ozet);

    li.append(metin, alt);
    liste.appendChild(li);
  });

  // Bu hikâyenin puan tablosu
  const sonuc = durum.oyunSonucu;
  if (sonuc.length && sonuc[0].puan > 0) {
    const kazananlar = sonuc.filter(k => k.puan === sonuc[0].puan).map(k => k.ad);
    $("kazananYazisi").textContent = "🏆 Bu hikâyenin kazananı: " + kazananlar.join(" ve ") + "!";
  } else {
    $("kazananYazisi").textContent = "Bu hikâyede kimse puan almadı.";
  }
  tabloCiz("oyunTablosu", ["#", "Oyuncu", "Puan", "Ortalama", "Cevap"],
    sonuc.map((k, i) => ({
      id: k.id,
      hucreler: [i + 1, k.ad, "★ " + k.puan, k.oySayisi ? (k.puan / k.oySayisi).toFixed(1) : "-", k.cevapSayisi]
    }))
  );

  // Partinin genel liderlik tablosu
  partiTablosunuCiz("partiTablosu");

  // Devam / çık butonları ve bilgi yazısı
  const devamEdenAdlar = durum.oyuncular
    .filter(o => durum.devamEdenler.includes(o.id))
    .map(o => o.ad);
  const benDevamEdiyorum = durum.devamEdenler.includes(benimId);

  $("devamBtn").disabled = benDevamEdiyorum;
  $("devamBtn").classList.toggle("secili", benDevamEdiyorum);
  $("devamBtn").textContent = benDevamEdiyorum ? "Devam ediyorsun ✓" : "Partiden Devam Et";

  if (odaSahibiMiyim) {
    $("sonucBilgi").textContent = devamEdenAdlar.length
      ? "Devam etmek isteyenler: " + devamEdenAdlar.join(", ") + ". Devam edersen herkes bekleme odasına geçer."
      : "Devam edersen herkes bekleme odasına geçer ve yeni bir hikâye başlatabilirsin.";
  } else if (benDevamEdiyorum) {
    $("sonucBilgi").textContent = "Oda sahibinin devam etmesi bekleniyor…";
  } else {
    $("sonucBilgi").textContent = "";
  }
}


// =====================================================
// 8) TEPKİLER ("Hadi la!", 😂 ...)
// =====================================================

// Butona basınca: tepkiyi oda sahibine gönder, butonları kısa süre kilitle
function tepkiGonder(kod) {
  const butonlar = document.querySelectorAll(".tepki-buton");
  butonlar.forEach(b => (b.disabled = true));
  setTimeout(() => butonlar.forEach(b => (b.disabled = false)), TEPKI_BEKLEME);

  if (odaSahibiMiyim) {
    tepkiGeldi(benimId, kod);
  } else if (odaBaglantisi && odaBaglantisi.open) {
    odaBaglantisi.send({ tip: "tepki", kod: kod });
  }
}

// (Oda sahibi) Bir tepki gelince kontrol edip herkese iletir
function tepkiGeldi(oyuncuId, kod) {
  if (!durum || durum.asama !== "oyun" || !TEPKILER[kod]) return;

  const oyuncu = durum.oyuncular.find(o => o.id === oyuncuId);
  if (!oyuncu) return;

  // Çok hızlı art arda gelen tepkileri yok say (spam koruması)
  const simdi = Date.now();
  if (simdi - (sonTepkiZamanlari[oyuncuId] || 0) < TEPKI_BEKLEME - 200) return;
  sonTepkiZamanlari[oyuncuId] = simdi;

  // Tepkiler oyunun kalıcı durumuna eklenmez, sadece anlık olarak gönderilir
  const olay = { tip: "tepki", kod: kod, ad: oyuncu.ad };
  for (const id in misafirler) {
    if (misafirler[id].open) misafirler[id].send(olay);
  }
  tepkiGoster(olay);
}

// Tepkiyi ekranda aşağıdan yukarı uçan bir balon olarak gösterir
function tepkiGoster(olay) {
  const tepki = TEPKILER[olay.kod];
  if (!tepki) return;

  const balon = document.createElement("div");
  balon.className = "tepki-balon" + (tepki.emoji ? " emoji" : "");
  balon.textContent = tepki.yazi;

  const kimden = document.createElement("small");
  kimden.textContent = olay.ad; // textContent: isim HTML olarak çalıştırılmaz
  balon.appendChild(kimden);

  // Ekranın rastgele bir yerinden çıksın
  balon.style.left = (15 + Math.random() * 70) + "%";
  $("tepkiAlani").appendChild(balon);
  balon.addEventListener("animationend", () => balon.remove());
}


// =====================================================
// 9) SESLİ OKUMA, KOPYALAMA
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
  const tablo = durum.oyunSonucu.map((k, i) => (i + 1) + ". " + k.ad + " — " + k.puan + " puan").join("\n");
  panoyaKopyala(
    tamHikayeMetni() + "\n\nKim ne yazdı:\n" + yazanlar + "\n\nPuanlar:\n" + tablo,
    "Hikâye kopyalandı"
  );
}

function baglantiyiKopyala() {
  const adres = location.href.split("?")[0] + "?oda=" + durum.kod;
  panoyaKopyala(adres, "Bağlantı kopyalandı");
}


// =====================================================
// 10) BAŞLANGIÇ: butonları bağla
// =====================================================
$("odaKurBtn").addEventListener("click", odaKur);
$("katilBtn").addEventListener("click", odayaKatil);
$("kodGirdisi").addEventListener("keydown", olay => { if (olay.key === "Enter") odayaKatil(); });
$("linkKopyalaBtn").addEventListener("click", baglantiyiKopyala);
$("lobiTurSecimi").addEventListener("change", turSayisiniDegistir);
$("baslatBtn").addEventListener("click", oyunuBaslat);
$("lobidenCikBtn").addEventListener("click", cikButonu);
$("puanGonderBtn").addEventListener("click", () => {
  odaSahibineGonder({ tip: "puanlar", puanlar: benimPuanlarim });
});
$("sonucGosterBtn").addEventListener("click", sonuclariHemenGoster);
$("okuBtn").addEventListener("click", sesliOku);
$("kopyalaBtn").addEventListener("click", hikayeyiKopyala);
$("devamBtn").addEventListener("click", devamButonu);
$("cikBtn").addEventListener("click", cikButonu);
document.querySelectorAll(".tepki-buton").forEach(buton => {
  buton.addEventListener("click", () => tepkiGonder(buton.dataset.tepki));
});

// Bağlantıyla gelindiyse (ör. sayfa.html?oda=ABCD) kodu otomatik doldur
const adrestekiKod = new URLSearchParams(location.search).get("oda");
if (adrestekiKod) {
  $("kodGirdisi").value = adrestekiKod.toUpperCase();
  girisMesaji("Oda kodu dolduruldu. Takma adını yazıp Katıl'a bas.");
}

// Sayfa kapanırken bağlantıyı düzgünce kapat
window.addEventListener("beforeunload", () => { if (peer) peer.destroy(); });

ekraniCiz();
