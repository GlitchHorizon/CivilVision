class CreateModel3Ds < ActiveRecord::Migration[7.1]
  def change
    create_table :model3_ds do |t|
      t.references :user, null: false, foreign_key: true
      t.string :file_name
      t.string :file_type
      t.string :file_path

      t.timestamps
    end
  end
end
