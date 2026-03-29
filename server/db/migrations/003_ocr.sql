ALTER TABLE expenses 
ADD COLUMN ocr_text TEXT,
ADD COLUMN ocr_status VARCHAR(20) DEFAULT 'processing' CHECK (ocr_status IN ('processing', 'complete', 'failed'));
