import type { Metadata } from "next";

export const metadata: Metadata = { title: "Gizlilik ve KVKK — Kamyon Arkası Yazıları" };

const bolumler = [
  ["Hangi verileri alıyoruz?", "Hesap açarken e-posta adresini, kullanıcı adını ve şifreni (şifrelenmiş olarak) alırız. Yazı gönderirken yüklediğin fotoğrafı, yazıyı, kategoriyi, görüldüğü yeri ve sayfada görünecek adı; ayrıca yaptığın yorumları, beğenileri ve favorilerini işleriz."],
  ["Neden işliyoruz?", "Hesabını oluşturmak ve doğrulamak, gönderilerini yayımlamak, yorum ve beğeni özelliklerini sunmak, spam ve kötüye kullanımı önlemek için. E-posta adresin herkese açık gösterilmez; yalnızca hesap doğrulama ve şifre sıfırlama e-postaları için kullanılır. Pazarlama e-postası göndermeyiz."],
  ["Nerede saklanıyor?", "Veriler, hizmet aldığımız bulut veritabanı ve dosya depolama sağlayıcısında (Supabase) saklanır. Sağlayıcının sunucuları yurt dışında olabilir; hesap açarken bu aktarıma açık rıza vermiş olursun."],
  ["Plaka ve yüzler", "Fotoğraflarda görünebilecek plaka ve yüzler kişisel veri sayılabilir. Bu nedenle gönderiler yayımlanmadan önce incelenir; plaka ve yüzler gizlenir ya da gönderi yayımlanmaz."],
  ["Fotoğraf hakları", "Yalnızca kendi çektiğin fotoğrafları gönder. Gönderirken, fotoğrafın sitede yayımlanmasına izin vermiş olursun. Kaldırılmasını istediğin bir içerik için iletişim adresine yazabilirsin."],
  ["Yorumlar", "Yorumların kullanıcı adınla birlikte herkese açık görünür. Hakaret, nefret söylemi veya kişisel bilgi içeren yorumlar kaldırılır, tekrarlayan ihlallerde hesap kısıtlanır."],
  ["Çerezler", "Yalnızca oturumunu açık tutmak için gerekli işlevsel çerezler kullanılır. Reklam ya da takip çerezi yok."],
  ["Haklarınız", "6698 sayılı KVKK kapsamında verilerine erişme, düzeltilmesini veya hesabının ve verilerinin silinmesini talep etme hakkın var. Taleplerini [İLETİŞİM E-POSTASI] adresine iletebilirsin."],
];

export default function Gizlilik() {
  return (
    <main className="py-16">
      <div className="mx-auto max-w-[760px] px-6">
        <h1 className="font-display text-[clamp(38px,6vw,56px)] font-bold uppercase leading-[1.05]">Gizlilik ve KVKK</h1>
        <p className="mt-4 rounded-md border-2 border-yol bg-[#fff6d6] px-4 py-3 text-[15px]">
          Bu sayfa bir taslaktır. Siteyi yayına almadan önce bir hukuk danışmanıyla gözden geçirip veri sorumlusu bilgilerini ([ADINIZ / ÜNVANINIZ], [İLETİŞİM E-POSTASI]) doldurun.
        </p>
        <div className="mt-8 flex flex-col gap-8 text-[17px] leading-relaxed">
          {bolumler.map(([b, m]) => (
            <section key={b}>
              <h2 className="font-display text-2xl font-bold uppercase">{b}</h2>
              <p className="mt-2">{m}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
