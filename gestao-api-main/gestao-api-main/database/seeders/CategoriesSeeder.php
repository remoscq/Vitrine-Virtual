<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Setting;
use Illuminate\Database\Seeder;

class CategoriesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * php artisan db:seed --class=PaymentFormSeeder
     * @return void
     */
    public function run()
    {
        $data = [
            ["name" => "Posto de lavagem"],
            ["name" => "Emplacadora"],
            ["name" => "Concessionária de veículos"],
            ["name" => "Petshop"],
            ["name" => "Lanchonete"],
            ["name" => "Supermercado, Mercadinho"],
            ["name" => "Oficina"],
            ["name" => "Loja de vestuário"],
            ["name" => "Açougue, Frigoríficos"],
            ["name" => "Clínicas"],
            ["name" => "Loja de Eletrônicos"],
            ["name" => "Madereira"],
            ["name" => "Material de Construção"],
            ["name" => "Loja de cosméticos"],
            ["name" => "Loja de móveis"],
            ["name" => "Barbearia"],
            ["name" => "Bordados"],
            ["name" => "Auto Escola"],
            ["name" => "Loja de Confecções"],
            ["name" => "Loja de Sapatos"],
            ["name" => "Vistoria"],
            ["name" => "Pizzarias"],
            ["name" => "Posto de gasolina"],
            ["name" => "Escola"],
            ["name" => "Personalizados"],
            ["name" => "Clube"],
            ["name" => "Produtos Agropecuários"],
            ["name" => "Marmoraria"],
            ["name" => "Funerária"],
            ["name" => "Taxista"],
            ["name" => "Loja de Tintas"],
            ["name" => "Escritório de advocacia"],
            ["name" => "Bar e Restaurantes"],
            ["name" => "Loja de Autopeças"],
            ["name" => "Loja de Motos"],
            ["name" => "Serralheria"],
            ["name" => "Instituição"],
            ["name" => "Loja de som Automotivos"],
            ["name" => "Proteção Veicular"],
            ["name" => "Loja de acessórios"],
            ["name" => "Estética"],
            ["name" => "Distribuidora de bebidas, agua e gás"],
            ["name" => "Agência de Propagada"],
            ["name" => "Loja de informática"],
            ["name" => "Loja de colchões"],
            ["name" => "Hortifruti"],
            ["name" => "Turismo"],
            ["name" => "ESTÉTICA"],
            ["name" => "Salão de Beleza"],
            ["name" => "Chaveiro"],
            ["name" => "Bomboniere"],
            ["name" => "Imobiliária"],
            ["name" => "Drogaria"],
            ["name" => "Tabacaria"],
            ["name" => "Embalagens plásticas"],
            ["name" => "Turismo"],
            ["name" => "Produtos de Limpeza"],
            ["name" => "Casa de Eventos"],
            ["name" => "Escritório de Contabilidade"],
            ["name" => "Vidraçaria"],
            ["name" => "Loja de Variedades"],
            ["name" => "Studio de Tatuagem"],
            ["name" => "Locadora de Veículos"],
            ["name" => "Uber"],
            ["name" => "Ótica"],
            ["name" => "Gesso"],
            ["name" => "Panificadora"],
            ["name" => "Hotel/Pousada"],
            ["name" => "Transportadora"],
            ["name" => "Personal"],
            ["name" => "Eletricista"],
            ["name" => "Sorveteria"],
            ["name" => "Lavanderia"],
            ["name" => "Gráfica"],
            ["name" => "Academia"],
            ["name" => "Pagamentos"],
            ["name" => "Gráfica"],
            ["name" => "Extintores"],
            ["name" => "Produtos naturais"],
            ["name" => "Arquiteto"],
            ["name" => "Contabilidade"],
            ["name" => "Oficina de Eletronicos"],
            ["name" => "Estacionamento"]
        ];
        array_walk($data, function ($item) {
            Category::updateOrCreate($item);
        });
    }
}
