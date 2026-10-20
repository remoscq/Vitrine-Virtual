<?php

namespace Database\Seeders;

use App\Enums\UserRoles;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * php artisan db:seed --class=RolesAndPermissionsSeeder
     * @return void
     */
    public function run()
    {
        // DEFINE GUARD
        $guard_api = ['guard_name' => 'api'];

        //  ROLES
        $roleAdmin = Role::updateOrCreate(['name' => UserRoles::SUPER_ADMIN], $guard_api);
        $roleCustomer = Role::updateOrCreate(['name' => UserRoles::CUSTOMER], $guard_api);
        $roleCompany = Role::updateOrCreate(['name' => UserRoles::COMPANY], $guard_api);

        $adminPermissions = [];
        $customerPermissions = [];
        $companyPermissions = [];

        // CUSTOMER ADM//
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'settings:list'],
            array_merge($guard_api, ['description' => 'Listar Configurações'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'settings:create'],
            array_merge($guard_api, ['description' => 'Cadastrar Configurações'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'settings:edit'],
            array_merge($guard_api, ['description' => 'Editar Configurações'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'settings:delete'],
            array_merge($guard_api, ['description' => 'Excluir Configurações'])
        );


        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'customers:list'],
            array_merge($guard_api, ['description' => 'Listar Clientes'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'customers:show'],
            array_merge($guard_api, ['description' => 'Ver Detalhes de Cliente'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'customers:create'],
            array_merge($guard_api, ['description' => 'Cadastrar Clientes'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'customers:edit'],
            array_merge($guard_api, ['description' => 'Editar Cliente'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'customers:delete'],
            array_merge($guard_api, ['description' => 'Excluir Cliente'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'customers:audits'],
            array_merge($guard_api, ['description' => 'Listar Auditoria de Clientes'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:list'],
            array_merge($guard_api, ['description' => 'Listar Produtos e Serviços'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:show'],
            array_merge($guard_api, ['description' => 'Ver detalhes de Produtos e Serviços'])
        );

        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:create'],
            array_merge($guard_api, ['description' => 'Criar Produtos e Serviços'])
        );

        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:edit'],
            array_merge($guard_api, ['description' => 'Editar Produtos e Serviços'])
        );

        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:delete'],
            array_merge($guard_api, ['description' => 'Excluir Produtos e Serviços'])
        );

        // COMPANIES //
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'companies:list'],
            array_merge($guard_api, ['description' => 'Listar Empresas'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'companies:show'],
            array_merge($guard_api, ['description' => 'Ver Detalhes de Empresas'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'companies:create'],
            array_merge($guard_api, ['description' => 'Cadastrar Empresas'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'companies:edit'],
            array_merge($guard_api, ['description' => 'Editar Empresa'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'companies:delete'],
            array_merge($guard_api, ['description' => 'Excluir Empresa'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'companies:audits'],
            array_merge($guard_api, ['description' => 'Listar Auditoria de Empresas'])
        );

        // ADDRESSES //
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'addresses:list'],
            array_merge($guard_api, ['description' => 'Listar Endereços'])
        );
        $adminPermissions[] =  Permission::updateOrCreate(
            ['name' => 'addresses:show'],
            array_merge($guard_api, ['description' => 'Ver Detalhes de Endereço'])
        );

        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'addresses:show'],
            array_merge($guard_api, ['description' => 'Ver Detalhes de Endereço'])
        );

        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'addresses:list'],
            array_merge($guard_api, ['description' => 'Listar Endereços'])
        );

        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'addresses:edit'],
            array_merge($guard_api, ['description' => 'Listar Endereços'])
        );

        //CATEGORIES ADM
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'categories:list'],
            array_merge($guard_api, ['description' => 'Listar Categorias'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'categories:show'],
            array_merge($guard_api, ['description' => 'Ver Detalhes da Categoria'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'categories:create'],
            array_merge($guard_api, ['description' => 'Cadastrar Categorias'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'categories:edit'],
            array_merge($guard_api, ['description' => 'Editar Categoria'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'categories:delete'],
            array_merge($guard_api, ['description' => 'Excluir Categoria'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'categories:audits'],
            array_merge($guard_api, ['description' => 'Listar Auditoria de Categoria'])
        );


        //ALERTS ADM
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'alerts:list'],
            array_merge($guard_api, ['description' => 'Listar Alertas'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'alerts:show'],
            array_merge($guard_api, ['description' => 'Ver Detalhes do Alerta'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'alerts:create'],
            array_merge($guard_api, ['description' => 'Cadastrar Alerta'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'alerts:edit'],
            array_merge($guard_api, ['description' => 'Editar Alerta'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'alerts:delete'],
            array_merge($guard_api, ['description' => 'Excluir Alerta'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'alerts:audits'],
            array_merge($guard_api, ['description' => 'Listar Auditoria de Alertas'])
        );

        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'publicities:list'],
            array_merge($guard_api, ['description' => 'Listar Publicidades'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'publicities:show'],
            array_merge($guard_api, ['description' => 'Ver Detalhes do Publicidade'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'publicities:create'],
            array_merge($guard_api, ['description' => 'Cadastrar Publicidade'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'publicities:edit'],
            array_merge($guard_api, ['description' => 'Editar Publicidade'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'publicities:delete'],
            array_merge($guard_api, ['description' => 'Excluir Publicidade'])
        );
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'publicities:audits'],
            array_merge($guard_api, ['description' => 'Listar Auditoria de Publicidades'])
        );

        // ENVIAR NOTIFICACOES
        $adminPermissions[] = Permission::updateOrCreate(
            ['name' => 'send-notification'],
            array_merge($guard_api, ['description' => 'Enviar Notificações'])
        );

        //ADDRESSES CUSTOMER
        $customerPermissions[] = Permission::updateOrCreate(
            ['name' => 'addresses:create'],
            array_merge($guard_api, ['description' => 'Cadastrar Endereços'])
        );
        $customerPermissions[] = Permission::updateOrCreate(
            ['name' => 'addresses:edit'],
            array_merge($guard_api, ['description' => 'Editar Endereço'])
        );
        $customerPermissions[] = Permission::updateOrCreate(
            ['name' => 'addresses:audits'],
            array_merge($guard_api, ['description' => 'Listar Auditoria de Endereços'])
        );
        //CUSTOMER PRODUCT
        $customerPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:list'],
            array_merge($guard_api, ['description' => 'Listar Produtos e Serviços'])
        );

        $customerPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:list'],
            array_merge($guard_api, ['description' => 'Listar Clientes'])
        );
        $customerPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:show'],
            array_merge($guard_api, ['description' => 'Ver Detalhes de Comentário'])
        );
        $customerPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:create'],
            array_merge($guard_api, ['description' => 'Cadastrar Comentários'])
        );
        $customerPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:edit'],
            array_merge($guard_api, ['description' => 'Editar Comentário'])
        );
        $customerPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:delete'],
            array_merge($guard_api, ['description' => 'Excluir Comentário'])
        );
        $customerPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:audits'],
            array_merge($guard_api, ['description' => 'Listar Auditoria de Comentários'])
        );


        //  companies
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:list'],
            array_merge($guard_api, ['description' => 'Listar Clientes'])
        );
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:show'],
            array_merge($guard_api, ['description' => 'Ver Detalhes de Comentário'])
        );
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:create'],
            array_merge($guard_api, ['description' => 'Cadastrar Comentários'])
        );
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:edit'],
            array_merge($guard_api, ['description' => 'Editar Comentário'])
        );
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:delete'],
            array_merge($guard_api, ['description' => 'Excluir Comentário'])
        );
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'comments:audits'],
            array_merge($guard_api, ['description' => 'Listar Auditoria de Comentários'])
        );

        // PERMISSÕES DE EMPRESA
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:create'],
            array_merge($guard_api, ['description' => 'Criar Produtos e Serviços'])
        );
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:show'],
            array_merge($guard_api, ['description' => 'Ver detalhes de Produtos e Serviços'])
        );
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:list'],
            array_merge($guard_api, ['description' => 'Listar Produtos e Serviços'])
        );
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:edit'],
            array_merge($guard_api, ['description' => 'Editar Produtos e Serviços'])
        );
        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'product-services:delete'],
            array_merge($guard_api, ['description' => 'Excluir Produtos e Serviços'])
        );

        $companyPermissions[] = Permission::updateOrCreate(
            ['name' => 'publicities:list'],
            array_merge($guard_api, ['description' => 'Listar Publicidades'])
        );

        $roleAdmin->givePermissionTo($adminPermissions);
        $roleCustomer->givePermissionTo($customerPermissions);
        $roleCompany->givePermissionTo($companyPermissions);
    }
}
