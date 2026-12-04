<?php

namespace App\Filament\Resources;

use App\Filament\Resources\StudentResource\Pages;
use App\Models\ClassRoom;
use App\Models\Student;
use App\Models\User;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class StudentResource extends Resource
{
    protected static ?string $model = Student::class;
    protected static ?string $navigationIcon = 'heroicon-o-academic-cap';
    protected static ?string $navigationLabel = 'Data Siswa';
    protected static ?string $modelLabel = 'Siswa';
    protected static ?string $pluralModelLabel = 'Siswa';
    protected static ?int $navigationSort = 1;

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\TextInput::make('nisn')->label('NISN')->required()->maxLength(30),
            Forms\Components\TextInput::make('name')->label('Nama lengkap')->required()->maxLength(120),
            Forms\Components\Select::make('class_id')->label('Kelas')->options(fn () => ClassRoom::query()->orderBy('name')->pluck('name', 'id'))->required()->searchable(),
            Forms\Components\Select::make('parent_user_id')->label('Orang tua')->options(fn () => User::query()->where('role', 'parent')->orderBy('name')->pluck('name', 'id'))->searchable(),
            Forms\Components\Toggle::make('is_yatim')->label('Siswa yatim')->helperText('Siswa yatim otomatis bebas tagihan SPP.'),
            Forms\Components\Textarea::make('notes')->label('Catatan')->columnSpanFull(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->columns([
            Tables\Columns\TextColumn::make('nisn')->label('NISN')->searchable(),
            Tables\Columns\TextColumn::make('name')->label('Nama')->searchable()->sortable(),
            Tables\Columns\TextColumn::make('classRoom.name')->label('Kelas')->sortable(),
            Tables\Columns\TextColumn::make('parentUser.name')->label('Orang tua')->searchable(),
            Tables\Columns\IconColumn::make('is_yatim')->label('Yatim')->boolean(),
        ])->filters([
            Tables\Filters\TernaryFilter::make('is_yatim')->label('Status yatim'),
        ])->actions([
            Tables\Actions\EditAction::make(),
        ])->bulkActions([
            Tables\Actions\BulkActionGroup::make([Tables\Actions\DeleteBulkAction::make()]),
        ]);
    }

    public static function getRelations(): array { return []; }
    public static function getPages(): array
    {
        return ['index' => Pages\ListStudents::route('/'), 'create' => Pages\CreateStudent::route('/create'), 'edit' => Pages\EditStudent::route('/{record}/edit')];
    }
}
