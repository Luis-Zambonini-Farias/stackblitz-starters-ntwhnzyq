-- Execute no Supabase > SQL Editor
-- Adiciona campo de recorrência na tabela tasks

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS recurrence TEXT 
  CHECK (recurrence IN ('none', 'daily', 'weekly', 'monthly', 'custom_day'))
  DEFAULT 'none';

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS recurrence_day INT 
  CHECK (recurrence_day BETWEEN 1 AND 31);
