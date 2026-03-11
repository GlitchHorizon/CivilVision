Rails.application.routes.draw do
  scope '/api' do
    resources :models, only: [:index, :show, :create] do
      collection do
        post 'upload', to: 'models#create'
      end
    end
  end
end
