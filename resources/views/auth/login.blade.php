@include('layouts.react', [
    'title' => 'SMARTFALAH — ' . ($activeTab === 'register' ? 'Buat Akun' : 'Masuk'),
    'page' => 'login',
    'props' => [
        'activeTab' => $activeTab,
        'errors' => $errors->all(),
        'success' => session('success'),
        'oldInput' => [
            'login' => old('login'),
            'username' => old('username'),
            'phone' => old('phone'),
        ],
    ],
])
