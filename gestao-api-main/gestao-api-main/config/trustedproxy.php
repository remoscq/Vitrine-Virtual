<?php

/**
 * Proxies cujo X-Forwarded-For a API aceita como o IP real do cliente.
 *
 * Por que importa: o throttle de 'api' (RouteServiceProvider) limita rotas sem
 * login POR IP. A vitrine web (SvelteKit) chama a API a partir do próprio
 * servidor, então, sem isto, todo visitante da web aparece com o MESMO IP e o
 * limite de 60/min passa a valer para todos somados -- e uma pessoa sozinha
 * esgota o limite de login de todo mundo.
 *
 * Coloque aqui SÓ o IP do servidor da vitrine web (vírgulas para mais de um).
 * Nunca '*': com '*', qualquer um forja o próprio IP mandando o header, e o
 * limite deixa de valer.
 *
 * Sem a variável, nada muda: nenhum proxy é confiado.
 */
return [
    'proxies' => env('TRUSTED_PROXIES'),
];
