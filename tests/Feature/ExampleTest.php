<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_guest_sees_smartfalah_login_page(): void
    {
        $this->get('/')->assertRedirectToRoute('login');
        $this->get('/login')->assertOk()->assertSee('SMARTFALAH');
    }
}