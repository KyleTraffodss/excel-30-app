import { susun } from './awal';
import { bersyarat as p, bogor } from './syarat';
import { hitung } from './rumus';

export default susun(11,'Cabang Bogor menagih penjualan yang sudah dibayar. Pisahkan transaksi menurut status dan periksa apakah seluruh penjualan tercakup.',[p(0),p(1),p(2),p(3),p(4)],hitung(bogor),['Mengapa omzet lunas bisa berbeda dari total?', 'Apa yang terjadi pada nilai tepat di ambang?']);
