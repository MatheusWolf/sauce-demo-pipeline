import { test, expect } from '@playwright/test';

const PASSWORD = 'secret_sauce';

test.describe('SauceDemo testes', () => {

  // 1. Login com sucesso (standard_user)
  test('01 - Login com standard_user deve redirecionar para o inventário', async ({ page }) => {
    await page.goto('/');
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.locator('.title')).toHaveText('Products');
  });

  // 2. Usuário bloqueado
  test('02 - locked_out_user deve exibir mensagem de bloqueio', async ({ page }) => {
    await page.goto('/');
    await page.fill('#user-name', 'locked_out_user');
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');

    await expect(page.locator('[data-test="error"]'))
      .toContainText('Sorry, this user has been locked out.');
  });

  // 3. Senha incorreta
  test('03 - Senha incorreta deve exibir erro de credenciais', async ({ page }) => {
    await page.goto('/');
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', 'senha_errada');
    await page.click('#login-button');

    await expect(page.locator('[data-test="error"]'))
      .toContainText('Username and password do not match');
  });

  // 4. Campos vazios
  test('04 - Login com campos vazios deve exibir erro de usuário obrigatório', async ({ page }) => {
    await page.goto('/');
    await page.click('#login-button');

    await expect(page.locator('[data-test="error"]'))
      .toContainText('Username is required');
  });

  // 5. Adicionar item ao carrinho
  test('05 - Adicionar produto ao carrinho atualiza o contador', async ({ page }) => {
    await page.goto('/');
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');

    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
  });

  // 6. Remover item do carrinho
  test('06 - Remover produto do carrinho zera o contador', async ({ page }) => {
    await page.goto('/');
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');

    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
    await page.click('[data-test="remove-sauce-labs-backpack"]');
    await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);
  });

  // 7. Ordenar produtos por preço (menor para maior)
  test('07 - Ordenar por preço crescente deve colocar o item mais barato primeiro', async ({ page }) => {
    await page.goto('/');
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');

    await page.selectOption('[data-test="product-sort-container"]', 'lohi');
    const firstPrice = await page.locator('.inventory_item_price').first().textContent();
    expect(firstPrice).toBe('$7.99');
  });

  // 8. Acessar detalhes de um produto
  test('08 - Clicar no produto abre a página de detalhes', async ({ page }) => {
    await page.goto('/');
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');

    await page.click('[data-test="item-4-title-link"]');
    await expect(page).toHaveURL(/inventory-item\.html/);
    await expect(page.locator('.inventory_details_name')).toHaveText('Sauce Labs Backpack');
  });

  // 9. Finalizar compra (fluxo completo)
  test('09 - Fluxo completo de checkout deve exibir confirmação', async ({ page }) => {
    await page.goto('/');
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');

    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
    await page.click('.shopping_cart_link');
    await page.click('[data-test="checkout"]');

    await page.fill('[data-test="firstName"]', 'João');
    await page.fill('[data-test="lastName"]', 'Silva');
    await page.fill('[data-test="postalCode"]', '01000-000');
    await page.click('[data-test="continue"]');
    await page.click('[data-test="finish"]');

    await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
  });

  // 10. Logout
  test('10 - Logout deve retornar para a tela de login', async ({ page }) => {
    await page.goto('/');
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');

    await page.click('#react-burger-menu-btn');
    await page.click('#logout_sidebar_link');

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.locator('#login-button')).toBeVisible();
  });

});