insert into achievements (code, name, description, threshold, metric) values
  ('ai_slayer', 'AI Slayer', 'Catch 10 hallucinations', 10, 'hallucinations_caught'),
  ('junior_auditor', 'Junior Auditor', 'Score 1,000 points', 1000, 'score'),
  ('forensic_accountant', 'Forensic Accountant', 'Catch 50 AI mistakes', 50, 'hallucinations_caught'),
  ('human_judgment', 'Human Judgment', 'Beat AI on Hard Mode', 1, 'hard_mode_win'),
  ('trust_but_verify', 'Trust But Verify', 'Challenge AI correctly 25 times', 25, 'correct_challenges')
on conflict (code) do nothing;
