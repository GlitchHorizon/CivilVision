class User < ApplicationRecord
  has_many :model3_ds, dependent: :destroy

  validates :email, presence: true, uniqueness: true
  validates :uid, presence: true, uniqueness: true
end
