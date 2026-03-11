class ModelsController < ApplicationController
  before_action :require_login

  def index
    models = current_user.model3_ds.order(created_at: :desc)
    render json: models.map { |m| serialize_model(m) }
  end

  def show
    model = current_user.model3_ds.find(params[:id])
    render json: serialize_model(model)
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Not found' }, status: :not_found
  end

  def create
    unless params[:file].present?
      return render json: { error: 'No file uploaded' }, status: :unprocessable_entity
    end

    file = params[:file]
    
    model = current_user.model3_ds.new(
      file_name: file.original_filename,
      file_type: file.content_type || 'unknown'
    )
    
    # Normally we do conversion here. For Phase 1 we use a background job or system call.
    # Because blender was missing, we just attach the file to active storage directly.
    # The actual conversion logic using blender CLI:
    # `blender --background --python scripts/convert_to_glb.py -- #{input} #{output}`
    model.file.attach(file)

    if model.save
      model.update(file_path: url_for(model.file))
      render json: serialize_model(model), status: :created
    else
      render json: { errors: model.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def serialize_model(model)
    {
      id: model.id,
      file_name: model.file_name,
      file_type: model.file_type,
      file_url: model.file.attached? ? url_for(model.file) : nil,
      created_at: model.created_at
    }
  end
end
